"""Tests for Molecular Ground-State Chemistry benchmark (INV-02-T)."""

import numpy as np

from qclab.molecular import (
    BOND_LENGTHS_ANGSTROM,
    CHEMICAL_ACCURACY_MHA,
    build_h2_hamiltonian,
    run_molecular_benchmark,
)


def test_h2_hamiltonians_are_hermitian() -> None:
    for r_ang in BOND_LENGTHS_ANGSTROM:
        h = build_h2_hamiltonian(r_ang)
        assert np.allclose(h, h.conj().T)


def test_molecular_dissociation_variational_bounds_INV_02_T() -> None:
    bench = run_molecular_benchmark(seed=42)
    assert bench["equilibrium_bond_angstrom"] == 0.74
    # Exact STO-3G H2 equilibrium FCI energy is -1.13727 Ha
    assert -1.145 < bench["equilibrium_fci_hartree"] < -1.130
    # Restricted Hartree-Fock must visibly fail dissociation at stretched bond lengths
    assert bench["max_hf_error_mha"] > 150.0
    # VQE and particle-conserving SQD must stay well inside 1.6 mHa chemical accuracy
    assert bench["max_vqe_error_mha"] < CHEMICAL_ACCURACY_MHA
    assert bench["max_sqd_error_mha"] < CHEMICAL_ACCURACY_MHA

    for pt in bench["curve"]:
        assert pt["hf_hartree"] >= pt["fci_hartree"] - 1e-6
        assert pt["vqe_hartree"] >= pt["fci_hartree"] - 1e-6
        assert pt["sqd_hartree"] >= pt["fci_hartree"] - 1e-6
