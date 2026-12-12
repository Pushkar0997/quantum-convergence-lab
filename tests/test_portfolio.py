"""Tests for Portfolio & CVaR Optimization benchmark (INV-02-T, INV-03-T)."""

import numpy as np

from qclab.portfolio import (
    COVARIANCE,
    build_portfolio_qubo_energies,
    run_portfolio_benchmark,
    solve_exact_classical,
    solve_qaoa_cvar,
)


def test_covariance_matrix_is_symmetric_positive_definite() -> None:
    assert np.allclose(COVARIANCE, COVARIANCE.T)
    eigvals = np.linalg.eigvalsh(COVARIANCE)
    assert float(eigvals.min()) > 0.0


def test_exact_classical_and_qaoa_reproducibility_INV_02_T() -> None:
    classical = solve_exact_classical(risk_aversion=1.5, budget=4)
    assert classical["highs_verified"] is True
    assert classical["feasibility_rate"] == 1.0
    assert len(classical["selected_assets"]) == 4

    # Verify exact enumeration matches brute-force minimum of feasible QUBO energies
    _, energies, feasible = build_portfolio_qubo_energies(risk_aversion=1.5, budget=4, penalty=0.65)
    assert abs(float(energies[feasible].min()) - classical["objective"]) < 1e-4

    # Locked seed determinism
    q1 = solve_qaoa_cvar(risk_aversion=1.5, budget=4, cvar_alpha=0.25, p_layers=2, seed=42)
    q2 = solve_qaoa_cvar(risk_aversion=1.5, budget=4, cvar_alpha=0.25, p_layers=2, seed=42)
    assert q1["objective"] == q2["objective"]
    assert q1["feasibility_rate"] == q2["feasibility_rate"]
    assert q1["objective"] >= classical["objective"] - 1e-5


def test_full_portfolio_benchmark_includes_honest_verdict_INV_03_T() -> None:
    res = run_portfolio_benchmark(seed=42)
    assert len(res["sweeps"]) == 3
    assert "CLASSICAL_DOMINATES_RUNTIME" in res["honest_verdict"]
