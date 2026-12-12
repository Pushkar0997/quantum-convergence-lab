"""Post-Quantum Cryptography (PQC) benchmarks: NIST FIPS 203/204/205, Mosca & AST scanner."""

from __future__ import annotations

import ast
import re
from dataclasses import asdict, dataclass
from typing import Any

# Official NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA) & classical specs (bytes).
CRYPTO_SPECS: list[dict[str, Any]] = [
    {
        "id": "x25519",
        "name": "X25519 (Classical ECDH)",
        "family": "KEM",
        "standard": "RFC 7748",
        "quantum_safe": False,
        "nist_level": 0,
        "public_key_bytes": 32,
        "ciphertext_or_sig_bytes": 32,
        "status": "CRITICAL_RSA_ECC",
    },
    {
        "id": "rsa-2048",
        "name": "RSA-2048",
        "family": "Signature / Key Exchange",
        "standard": "PKCS#1 / NIST SP 800-56B",
        "quantum_safe": False,
        "nist_level": 0,
        "public_key_bytes": 294,
        "ciphertext_or_sig_bytes": 256,
        "status": "CRITICAL_RSA_ECC",
    },
    {
        "id": "ecdsa-p256",
        "name": "ECDSA P-256",
        "family": "Signature",
        "standard": "FIPS 186-5",
        "quantum_safe": False,
        "nist_level": 0,
        "public_key_bytes": 64,
        "ciphertext_or_sig_bytes": 64,
        "status": "CRITICAL_RSA_ECC",
    },
    {
        "id": "x25519-mlkem768",
        "name": "X25519MLKEM768 (TLS Hybrid)",
        "family": "KEM",
        "standard": "IETF TLS 1.3 Hybrid / FIPS 203",
        "quantum_safe": True,
        "nist_level": 3,
        "public_key_bytes": 1216,
        "ciphertext_or_sig_bytes": 1120,
        "status": "TRANSITIONAL_HYBRID",
    },
    {
        "id": "ml-kem-512",
        "name": "ML-KEM-512",
        "family": "KEM",
        "standard": "NIST FIPS 203",
        "quantum_safe": True,
        "nist_level": 1,
        "public_key_bytes": 800,
        "ciphertext_or_sig_bytes": 768,
        "status": "PQC_COMPLIANT",
    },
    {
        "id": "ml-kem-768",
        "name": "ML-KEM-768",
        "family": "KEM",
        "standard": "NIST FIPS 203",
        "quantum_safe": True,
        "nist_level": 3,
        "public_key_bytes": 1184,
        "ciphertext_or_sig_bytes": 1088,
        "status": "PQC_COMPLIANT",
    },
    {
        "id": "ml-kem-1024",
        "name": "ML-KEM-1024",
        "family": "KEM",
        "standard": "NIST FIPS 203",
        "quantum_safe": True,
        "nist_level": 5,
        "public_key_bytes": 1568,
        "ciphertext_or_sig_bytes": 1568,
        "status": "PQC_COMPLIANT",
    },
    {
        "id": "ml-dsa-44",
        "name": "ML-DSA-44",
        "family": "Signature",
        "standard": "NIST FIPS 204",
        "quantum_safe": True,
        "nist_level": 2,
        "public_key_bytes": 1312,
        "ciphertext_or_sig_bytes": 2420,
        "status": "PQC_COMPLIANT",
    },
    {
        "id": "ml-dsa-65",
        "name": "ML-DSA-65",
        "family": "Signature",
        "standard": "NIST FIPS 204",
        "quantum_safe": True,
        "nist_level": 3,
        "public_key_bytes": 1952,
        "ciphertext_or_sig_bytes": 3309,
        "status": "PQC_COMPLIANT",
    },
    {
        "id": "ml-dsa-87",
        "name": "ML-DSA-87",
        "family": "Signature",
        "standard": "NIST FIPS 204",
        "quantum_safe": True,
        "nist_level": 5,
        "public_key_bytes": 2592,
        "ciphertext_or_sig_bytes": 4627,
        "status": "PQC_COMPLIANT",
    },
    {
        "id": "slh-dsa-128s",
        "name": "SLH-DSA-SHA2-128s",
        "family": "Signature",
        "standard": "NIST FIPS 205",
        "quantum_safe": True,
        "nist_level": 1,
        "public_key_bytes": 32,
        "ciphertext_or_sig_bytes": 7856,
        "status": "PQC_COMPLIANT",
    },
]

REGEX_RULES: list[tuple[str, str, str, str]] = [
    (
        r"\b(RSA\.generate|rsa\.generate_private_key|RS256|RS384|RS512|RSA_PKCS1|RSA-2048)\b",
        "RSA",
        "CRITICAL_RSA_ECC",
        "Migrate key exchange to X25519MLKEM768 / ML-KEM-768 (FIPS 203) and signatures to ML-DSA-65 (FIPS 204).",
    ),
    (
        r"\b(ECDSA|SECP256R1|SECP384R1|ES256|ES384|ec\.generate_private_key|DiffieHellman|DHParameter)\b",
        "ECC / DH",
        "CRITICAL_RSA_ECC",
        "Replace classical ECC/DH key agreement with hybrid X25519MLKEM768 and signatures with ML-DSA-65.",
    ),
    (
        r"\b(hashlib\.sha1|hashlib\.md5|SHA1|MD5)\b",
        "Legacy Hash",
        "LEGACY_HASH",
        "Upgrade legacy hash digests to SHA-256 or SHA-384 (CNSA 2.0 minimum).",
    ),
    (
        r"\b(X25519MLKEM768|ML-KEM|ML_KEM|Kyber|ML-DSA|ML_DSA|Dilithium|SLH-DSA|SPHINCS)\b",
        "PQC / Hybrid",
        "PQC_COMPLIANT",
        "Quantum-safe or transitional hybrid primitive detected; pin NIST FIPS 203/204/205 parameter sets.",
    ),
]

SAMPLE_VULNERABLE_SNIPPET = """import hashlib
from cryptography.hazmat.primitives.asymmetric import rsa, ec

# Legacy asymmetric key generation vulnerable to Harvest-Now-Decrypt-Later
private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
signing_key = ec.generate_private_key(ec.SECP256R1())
jwt_alg = "RS256"
legacy_digest = hashlib.sha1(b"session-payload").hexdigest()
"""


@dataclass(frozen=True)
class CryptoFinding:
    line: int
    algorithm: str
    severity: str
    match: str
    recommendation: str


def mosca_risk(shelf_life_x: float, migration_y: float, crqc_horizon_z: float) -> dict[str, Any]:
    """Evaluate Mosca's Inequality: X + Y > Z signals active Harvest-Now-Decrypt-Later exposure."""
    if shelf_life_x < 0 or migration_y < 0 or crqc_horizon_z <= 0:
        raise ValueError("Mosca parameters require X >= 0, Y >= 0, and Z > 0.")
    margin = round(crqc_horizon_z - (shelf_life_x + migration_y), 3)
    if margin < 0:
        tier = "EXPOSED_NOW"
    elif margin <= 2.0:
        tier = "ACTION_REQUIRED"
    else:
        tier = "MONITOR"
    return {
        "x_shelf_life_years": shelf_life_x,
        "y_migration_years": migration_y,
        "z_crqc_horizon_years": crqc_horizon_z,
        "safety_margin_years": margin,
        "exposed_today": margin < 0,
        "tier": tier,
    }


def scan_source_code(source: str) -> list[dict[str, Any]]:
    """Run deterministic AST + regex scan for quantum-vulnerable cryptographic calls."""
    findings: list[CryptoFinding] = []
    seen: set[tuple[int, str]] = set()

    # AST pass catches Python imports & calls precisely when source is valid Python.
    try:
        tree = ast.parse(source)
        for node in ast.walk(tree):
            if isinstance(node, ast.Call):
                call_name = ast.unparse(node.func)
                for pattern, alg, sev, rec in REGEX_RULES:
                    if re.search(pattern, call_name):
                        key = (node.lineno, alg)
                        if key not in seen:
                            seen.add(key)
                            findings.append(CryptoFinding(node.lineno, alg, sev, call_name, rec))
    except SyntaxError:
        # Non-Python snippets (TS/Go/config) fall through cleanly to line regex rules.
        pass

    for line_no, text in enumerate(source.splitlines(), start=1):
        for pattern, alg, sev, rec in REGEX_RULES:
            m = re.search(pattern, text)
            if m:
                key = (line_no, alg)
                if key not in seen:
                    seen.add(key)
                    findings.append(CryptoFinding(line_no, alg, sev, m.group(0), rec))

    findings.sort(key=lambda f: (f.line, f.algorithm))
    return [asdict(f) for f in findings]


def run_pqc_benchmark() -> dict[str, Any]:
    """Generate deterministic PQC NIST overhead table, Mosca surface, and sample AST scan."""
    base_kem = next(s for s in CRYPTO_SPECS if s["id"] == "x25519")
    base_sig = next(s for s in CRYPTO_SPECS if s["id"] == "ecdsa-p256")
    base_tls_bytes = base_kem["public_key_bytes"] + base_kem["ciphertext_or_sig_bytes"] + base_sig["public_key_bytes"] + base_sig["ciphertext_or_sig_bytes"]

    specs_enriched = []
    for spec in CRYPTO_SPECS:
        wire_total = spec["public_key_bytes"] + spec["ciphertext_or_sig_bytes"]
        ref_wire = (base_kem["public_key_bytes"] + base_kem["ciphertext_or_sig_bytes"]) if spec["family"] == "KEM" else (base_sig["public_key_bytes"] + base_sig["ciphertext_or_sig_bytes"])
        specs_enriched.append(
            {
                **spec,
                "wire_bytes": wire_total,
                "overhead_ratio_vs_ecc": round(wire_total / ref_wire, 2),
            }
        )

    hybrid_tls_bytes = 1216 + 1120 + 1952 + 3309  # X25519MLKEM768 + ML-DSA-65
    surface_points = []
    for x in range(1, 16, 2):
        for y in range(1, 11, 2):
            surface_points.append(mosca_risk(float(x), float(y), 10.0))

    sample_findings = scan_source_code(SAMPLE_VULNERABLE_SNIPPET)
    return {
        "domain": "pqc_crypto",
        "title": "Post-Quantum Cryptography (NIST FIPS 203/204/205 & Mosca Risk)",
        "algorithms": specs_enriched,
        "tls_handshake_comparison": {
            "classical_x25519_ecdsa_bytes": base_tls_bytes,
            "pqc_hybrid_mlkem768_mldsa65_bytes": hybrid_tls_bytes,
            "handshake_expansion_factor": round(hybrid_tls_bytes / base_tls_bytes, 2),
            "fits_single_tcp_initcwnd_14kb": hybrid_tls_bytes < 14_600,
        },
        "mosca_default": mosca_risk(shelf_life_x=7.0, migration_y=4.0, crqc_horizon_z=10.0),
        "mosca_surface": surface_points,
        "sample_snippet": SAMPLE_VULNERABLE_SNIPPET.strip(),
        "sample_findings": sample_findings,
        "honest_verdict": (
            f"PQC_IMMEDIATE_MIGRATION_VIABLE: X25519MLKEM768 + ML-DSA-65 expands TLS key+sig payload "
            f"from {base_tls_bytes} B to {hybrid_tls_bytes} B ({round(hybrid_tls_bytes / base_tls_bytes, 1)}x), "
            f"still fitting comfortably inside a standard 14.6 KB TCP initial congestion window."
        ),
    }
