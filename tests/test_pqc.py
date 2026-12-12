"""Tests for PQC NIST FIPS 203/204/205 specs, Mosca risk, and AST/regex scanner."""

import pytest

from qclab.pqc import CRYPTO_SPECS, mosca_risk, run_pqc_benchmark, scan_source_code


def test_nist_fips_203_204_byte_constants() -> None:
    by_id = {row["id"]: row for row in CRYPTO_SPECS}
    assert by_id["ml-kem-768"]["public_key_bytes"] == 1184
    assert by_id["ml-kem-768"]["ciphertext_or_sig_bytes"] == 1088
    assert by_id["ml-dsa-65"]["public_key_bytes"] == 1952
    assert by_id["ml-dsa-65"]["ciphertext_or_sig_bytes"] == 3309


def test_mosca_inequality_tiers_and_negative_validation() -> None:
    exposed = mosca_risk(7.0, 4.0, 10.0)
    assert exposed["exposed_today"] is True
    assert exposed["safety_margin_years"] == -1.0
    assert exposed["tier"] == "EXPOSED_NOW"

    safe = mosca_risk(2.0, 2.0, 10.0)
    assert safe["exposed_today"] is False
    assert safe["tier"] == "MONITOR"

    with pytest.raises(ValueError):
        mosca_risk(-1.0, 2.0, 10.0)


def test_scanner_catches_vulnerable_and_pqc_primitives() -> None:
    snippet = (
        "const jwtAlg = 'RS256';\n"
        "const kex = 'X25519MLKEM768';\n"
    )
    findings = scan_source_code(snippet)
    severities = {f["severity"] for f in findings}
    assert "CRITICAL_RSA_ECC" in severities
    assert "PQC_COMPLIANT" in severities

    bench = run_pqc_benchmark()
    assert bench["tls_handshake_comparison"]["fits_single_tcp_initcwnd_14kb"] is True
    assert len(bench["sample_findings"]) >= 3
