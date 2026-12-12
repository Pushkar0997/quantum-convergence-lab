# Modular Learning Curriculum — 12 Executed Jupyter Notebooks

Every domain is broken into **3 progressive, modular notebooks** (`01 Intuition & Baseline` -> `02 Mathematical/Quantum Encoding` -> `03 Benchmarks, Noise & Honest Limits`). Every notebook ships with real executed outputs and self-check assertions, running in `< 10s` on CPU with only `numpy` and `scipy`.

## Track 01 — Post-Quantum Cryptography (`01_pqc_cryptography/`)
1. [01_hndl_and_mosca_inequality.ipynb](01_pqc_cryptography/01_hndl_and_mosca_inequality.ipynb) — Harvest-Now-Decrypt-Later & Mosca $X+Y>Z$ urgency modeling
2. [02_nist_fips_203_204_205_wire_budgets.ipynb](01_pqc_cryptography/02_nist_fips_203_204_205_wire_budgets.ipynb) — Exact ML-KEM, ML-DSA, SLH-DSA byte budgets vs. 14.6 KB TCP initcwnd
3. [03_ast_crypto_scanner_and_migration.ipynb](01_pqc_cryptography/03_ast_crypto_scanner_and_migration.ipynb) — Deterministic AST/regex crypto discovery & FIPS migration validation

## Track 02 — Financial Portfolio & CVaR (`02_financial_portfolio/`)
1. [01_markowitz_and_exact_milp_baseline.ipynb](02_financial_portfolio/01_markowitz_and_exact_milp_baseline.ipynb) — Covariance geometry, risk aversion $\lambda$, and exact HiGHS MILP ground truth
2. [02_qubo_ising_and_qaoa_statevector.ipynb](02_financial_portfolio/02_qubo_ising_and_qaoa_statevector.ipynb) — Binary-to-Ising mapping & exact pure-NumPy QAOA statevector simulation
3. [03_cvar_tail_aggregation_and_honest_benchmarks.ipynb](02_financial_portfolio/03_cvar_tail_aggregation_and_honest_benchmarks.ipynb) — CVaR-$\alpha$ tail focus & anti-strawman runtime comparison

## Track 03 — Logistics Routing & QUBO Penalties (`03_logistics_routing/`)
1. [01_tsp_graph_and_exact_baseline.ipynb](03_logistics_routing/01_tsp_graph_and_exact_baseline.ipynb) — Euclidean hub graph & exact global optimal tour
2. [02_9qubit_assignment_qubo_encoding.ipynb](03_logistics_routing/02_9qubit_assignment_qubo_encoding.ipynb) — 3x3 binary permutation matrix & constraint encoding
3. [03_penalty_phase_transition_and_precision.ipynb](03_logistics_routing/03_penalty_phase_transition_and_precision.ipynb) — Penalty sweep $A \in [0.5, 14.0]$: infeasibility collapse vs. hardware precision

## Track 04 — Molecular Ground-State Chemistry (`04_molecular_chemistry/`)
1. [01_sto3g_ab_initio_integrals_from_scratch.ipynb](04_molecular_chemistry/01_sto3g_ab_initio_integrals_from_scratch.ipynb) — First-principles STO-3G Gaussian integrals & 2-qubit Hamiltonian
2. [02_hartree_fock_failure_and_vqe_ansatz.ipynb](04_molecular_chemistry/02_hartree_fock_failure_and_vqe_ansatz.ipynb) — RHF bond-breaking failure & UCCSD-VQE exact correlation recovery
3. [03_noisy_sqd_subspace_diagonalization.ipynb](04_molecular_chemistry/03_noisy_sqd_subspace_diagonalization.ipynb) — Noisy finite-shot SQD configuration recovery within `1.6 mHa`

## Verify All 12 Notebooks Locally
```powershell
python scripts/run_notebooks.py
```
