"""Molecular Ground-State Chemistry: First-Principles STO-3G H2 (Exact FCI vs. HF, VQE & SQD)."""

from __future__ import annotations

import time
from typing import Any

import numpy as np
from scipy.linalg import eigh
from scipy.optimize import minimize
from scipy.special import erf

CHEMICAL_ACCURACY_MHA = 1.6
ANGSTROM_TO_BOHR = 1.8897259886

# Exact STO-3G 1s contracted Gaussian basis for Hydrogen (zeta = 1.24, Szabo & Ostlund Table 3.8).
_ZETA = 1.24
_ALPHAS = np.array([0.109818, 0.405771, 2.22766], dtype=float) * (_ZETA**2)
_COEFS = np.array([0.444635, 0.535328, 0.154329], dtype=float)
_NORMS = (2.0 * _ALPHAS / np.pi) ** 0.75

BOND_LENGTHS_ANGSTROM = [
    0.40, 0.50, 0.60, 0.70, 0.74, 0.85, 1.00, 1.20, 1.40, 1.60, 1.80, 2.00, 2.20, 2.40,
]

_I = np.eye(2, dtype=np.complex128)
_X = np.array([[0, 1], [1, 0]], dtype=np.complex128)
_Y = np.array([[0, -1j], [1j, 0]], dtype=np.complex128)
_Z = np.array([[1, 0], [0, -1]], dtype=np.complex128)
_II, _ZI, _IZ, _ZZ = np.kron(_I, _I), np.kron(_Z, _I), np.kron(_I, _Z), np.kron(_Z, _Z)
_XX, _YY = np.kron(_X, _X), np.kron(_Y, _Y)


def _boys0(t: float) -> float:
    if t < 1e-10:
        return 1.0 - t / 3.0
    return float(0.5 * np.sqrt(np.pi / t) * erf(np.sqrt(t)))


def _sto3g_h2_integrals(r_angstrom: float) -> tuple[float, float, float, float, float]:
    """Compute exact STO-3G H2 MO integrals (h11, h22, J11, J22, K12, E_nuc) from first principles."""
    r = r_angstrom * ANGSTROM_TO_BOHR
    centers = np.array([0.0, r], dtype=float)
    s_ao = np.zeros((2, 2), dtype=float)
    t_ao = np.zeros((2, 2), dtype=float)
    v_ao = np.zeros((2, 2), dtype=float)

    for i in range(2):
        for j in range(2):
            rab2 = (centers[i] - centers[j]) ** 2
            for p in range(3):
                for q in range(3):
                    a, b = _ALPHAS[p], _ALPHAS[q]
                    w = _COEFS[p] * _COEFS[q] * _NORMS[p] * _NORMS[q]
                    ab = a + b
                    mu = a * b / ab
                    rp = (a * centers[i] + b * centers[j]) / ab
                    s_pq = (np.pi / ab) ** 1.5 * np.exp(-mu * rab2)
                    t_pq = mu * (3.0 - 2.0 * mu * rab2) * s_pq
                    v_pq = 0.0
                    for rc in centers:
                        v_pq += -2.0 * (np.pi / ab) * np.exp(-mu * rab2) * _boys0(ab * (rp - rc) ** 2)
                    s_ao[i, j] += w * s_pq
                    t_ao[i, j] += w * t_pq
                    v_ao[i, j] += w * v_pq

    # Symmetry-adapted molecular orbitals: sigma_g (bonding) and sigma_u (antibonding)
    c_mo = np.array(
        [
            [1.0 / np.sqrt(2.0 * (1.0 + s_ao[0, 1])), 1.0 / np.sqrt(2.0 * (1.0 - s_ao[0, 1]))],
            [1.0 / np.sqrt(2.0 * (1.0 + s_ao[0, 1])), -1.0 / np.sqrt(2.0 * (1.0 - s_ao[0, 1]))],
        ],
        dtype=float,
    )
    h_mo = c_mo.T @ (t_ao + v_ao) @ c_mo

    # Exact two-electron repulsion integrals (ij|kl) in AO basis
    eri_ao = np.zeros((2, 2, 2, 2), dtype=float)
    for i in range(2):
        for j in range(2):
            rab2 = (centers[i] - centers[j]) ** 2
            for k in range(2):
                for l in range(2):
                    rcd2 = (centers[k] - centers[l]) ** 2
                    val = 0.0
                    for p in range(3):
                        for q in range(3):
                            a, b = _ALPHAS[p], _ALPHAS[q]
                            ab = a + b
                            rp = (a * centers[i] + b * centers[j]) / ab
                            pref_ab = _COEFS[p] * _COEFS[q] * _NORMS[p] * _NORMS[q] * np.exp(-a * b / ab * rab2)
                            for m in range(3):
                                for n in range(3):
                                    c, d = _ALPHAS[m], _ALPHAS[n]
                                    cd = c + d
                                    rq = (c * centers[k] + d * centers[l]) / cd
                                    pref_cd = _COEFS[m] * _COEFS[n] * _NORMS[m] * _NORMS[n] * np.exp(-c * d / cd * rcd2)
                                    t_arg = (ab * cd / (ab + cd)) * (rp - rq) ** 2
                                    eri_p = (2.0 * np.pi**2.5) / (ab * cd * np.sqrt(ab + cd)) * _boys0(t_arg)
                                    val += pref_ab * pref_cd * eri_p
                    eri_ao[i, j, k, l] = val

    eri_mo = np.einsum("ip,jq,ijkl,kr,ls->pqrs", c_mo, c_mo, eri_ao, c_mo, c_mo)
    e_nuc = 1.0 / r
    return float(h_mo[0, 0]), float(h_mo[1, 1]), float(eri_mo[0, 0, 0, 0]), float(eri_mo[1, 1, 1, 1]), float(eri_mo[0, 1, 0, 1]), e_nuc


def build_h2_hamiltonian(r_angstrom: float) -> np.ndarray:
    """Build exact 2-qubit particle-conserving STO-3G H2 Hamiltonian at bond length R (Angstrom).

    Basis states: |01> = Hartree-Fock (sigma_g^2), |10> = doubly excited (sigma_u^2).
    """
    h11, h22, j11, j22, k12, e_nuc = _sto3g_h2_integrals(r_angstrom)
    e_hf = 2.0 * h11 + j11 + e_nuc
    e_dbl = 2.0 * h22 + j22 + e_nuc
    # Encode exact 2-electron singlet sector {|01>, |10>} into 2-qubit Pauli form
    g0 = 0.5 * (e_hf + e_dbl) + 0.5
    g1 = 0.25 * (e_hf - e_dbl)
    g2 = -g1
    g3 = 0.5  # Shifts non-particle-conserving |00>, |11> states upward by +1.0 Ha
    g4 = 0.5 * k12
    return g0 * _II + g1 * _ZI + g2 * _IZ + g3 * _ZZ + g4 * (_XX + _YY)


def uccsd_state(theta: float) -> np.ndarray:
    """Exact 1-parameter double-excitation UCCSD ansatz on the {|01>, |10>} singlet sector."""
    psi = np.zeros(4, dtype=np.complex128)
    psi[1] = np.cos(theta)  # |01> Hartree-Fock reference (sigma_g^2)
    psi[2] = -np.sin(theta)  # |10> doubly excited state (sigma_u^2)
    return psi


def solve_bond_point(r_ang: float, rng: np.random.Generator, shots: int = 2048) -> dict[str, Any]:
    """Compare Exact FCI, Hartree-Fock, UCCSD-VQE, and noisy Subspace Diagonalization (SQD)."""
    h_mat = build_h2_hamiltonian(r_ang)

    evals = eigh(h_mat, eigvals_only=True)
    e_fci = float(evals[0])

    psi_hf = uccsd_state(0.0)
    e_hf = float(np.real(psi_hf.conj() @ h_mat @ psi_hf))

    res_vqe = minimize(
        lambda t: float(np.real(uccsd_state(float(t[0])).conj() @ h_mat @ uccsd_state(float(t[0])))),
        x0=np.array([0.12]),
        method="BFGS",
    )
    theta_opt = float(res_vqe.x[0])
    e_vqe = float(res_vqe.fun)

    # Sample-based Quantum Diagonalization (SQD): finite-shot noisy sampling + subspace projection
    psi_opt = uccsd_state(theta_opt)
    probs = np.abs(psi_opt) ** 2
    noisy_probs = 0.98 * probs + 0.02 * 0.25
    noisy_probs /= noisy_probs.sum()
    counts = rng.multinomial(shots, noisy_probs)
    # Retain all observed particle-conserving configurations (SQD subspace recovery)
    subspace_idx = [i for i in (1, 2) if counts[i] >= 1]
    if not subspace_idx:
        subspace_idx = [1]
    e_sqd = float(eigh(h_mat[np.ix_(subspace_idx, subspace_idx)], eigvals_only=True)[0])

    hf_err_mha = abs(e_hf - e_fci) * 1000.0
    vqe_err_mha = abs(e_vqe - e_fci) * 1000.0
    sqd_err_mha = abs(e_sqd - e_fci) * 1000.0

    return {
        "bond_length_angstrom": r_ang,
        "fci_hartree": round(e_fci, 6),
        "hf_hartree": round(e_hf, 6),
        "vqe_hartree": round(e_vqe, 6),
        "sqd_hartree": round(e_sqd, 6),
        "e_dbl_hartree": round(float(np.real(uccsd_state(np.pi / 2).conj() @ h_mat @ uccsd_state(np.pi / 2))), 6),
        "coupling_k12_hartree": round(float(np.real(h_mat[1, 2])), 6),
        "prob_bonding_01": round(float(probs[1]), 4),
        "prob_antibonding_10": round(float(probs[2]), 4),
        "hf_error_mha": round(hf_err_mha, 3),
        "vqe_error_mha": round(vqe_err_mha, 4),
        "sqd_error_mha": round(sqd_err_mha, 4),
        "vqe_theta_rad": round(theta_opt, 4),
        "sqd_subspace_dim": len(subspace_idx),
        "vqe_within_chemical_accuracy": vqe_err_mha < CHEMICAL_ACCURACY_MHA,
        "sqd_within_chemical_accuracy": sqd_err_mha < CHEMICAL_ACCURACY_MHA,
    }


def run_molecular_benchmark(seed: int = 42) -> dict[str, Any]:
    """Run full ab-initio STO-3G H2 dissociation curve (0.40 A to 2.40 A)."""
    t0 = time.perf_counter()
    rng = np.random.default_rng(seed)
    curve = [solve_bond_point(r_ang, rng=rng) for r_ang in BOND_LENGTHS_ANGSTROM]
    wall_ms = (time.perf_counter() - t0) * 1000.0

    eq = min(curve, key=lambda pt: pt["fci_hartree"])
    max_hf_err = max(pt["hf_error_mha"] for pt in curve)
    max_vqe_err = max(pt["vqe_error_mha"] for pt in curve)
    max_sqd_err = max(pt["sqd_error_mha"] for pt in curve)

    return {
        "domain": "molecular_sqd",
        "title": "Molecular Ground-State Chemistry (Ab-Initio STO-3G H2: FCI vs. HF, VQE & SQD)",
        "molecule": "H2 (First-Principles STO-3G Integrals, 2-Qubit Singlet Sector)",
        "chemical_accuracy_mha": CHEMICAL_ACCURACY_MHA,
        "equilibrium_bond_angstrom": eq["bond_length_angstrom"],
        "equilibrium_fci_hartree": eq["fci_hartree"],
        "max_hf_error_mha": round(max_hf_err, 2),
        "max_vqe_error_mha": round(max_vqe_err, 4),
        "max_sqd_error_mha": round(max_sqd_err, 4),
        "wall_ms": round(wall_ms, 2),
        "seed": seed,
        "curve": curve,
        "honest_verdict": (
            f"CORRELATION_RECOVERED_AT_SMALL_SCALE: Restricted Hartree-Fock fails dissociation "
            f"(max error {max_hf_err:.1f} mHa vs. 1.6 mHa chemical accuracy), whereas UCCSD-VQE "
            f"(max {max_vqe_err:.3f} mHa) and particle-conserving SQD (max {max_sqd_err:.3f} mHa) "
            f"match exact FCI (eq {eq['fci_hartree']:.4f} Ha at {eq['bond_length_angstrom']} A). "
            f"2-qubit H2 is classically trivial; frontier value lies in scaling SQD to >40 active orbitals."
        ),
    }
