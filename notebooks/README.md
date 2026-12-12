# Modular Learning Curriculum — 20 Executed Jupyter Notebooks (5 per Domain)

Designed for **anyone learning quantum computing** — from complete beginners to practicing engineers. Every domain is broken into **5 progressive, self-contained notebooks** with plain-English analogies, before-code concept explainers, small runnable Python cells, after-code result analyses, editable experiments, and self-check assertions. Every notebook runs locally in `< 10s` using only `numpy` and `scipy`.

## Track 01 — Post-Quantum Cryptography (`01_pqc_cryptography/`)
1. [01_hndl_and_mosca_inequality.ipynb](01_pqc_cryptography/01_hndl_and_mosca_inequality.ipynb) — Why Shor breaks RSA, Harvest-Now-Decrypt-Later & Mosca $X+Y>Z$
2. [02_nist_fips_203_204_205_wire_budgets.ipynb](01_pqc_cryptography/02_nist_fips_203_204_205_wire_budgets.ipynb) — Exact ML-KEM, ML-DSA, SLH-DSA byte budgets vs. `14.6 KB` TCP window
3. [03_ast_crypto_scanner_and_migration.ipynb](01_pqc_cryptography/03_ast_crypto_scanner_and_migration.ipynb) — Deterministic AST/regex discovery, CBOM summaries & migration diffs
4. [04_lattice_intuition_lwe_and_grover_symmetric.ipynb](01_pqc_cryptography/04_lattice_intuition_lwe_and_grover_symmetric.ipynb) — Toy LWE lattice math in NumPy & why AES-256 resists Grover's algorithm
5. [05_crypto_agility_hybrid_migration_blueprint.ipynb](01_pqc_cryptography/05_crypto_agility_hybrid_migration_blueprint.ipynb) — Multi-service risk scoring & phased enterprise crypto-agility roadmap

## Track 02 — Financial Portfolio & CVaR (`02_financial_portfolio/`)
1. [01_markowitz_and_exact_milp_baseline.ipynb](02_financial_portfolio/01_markowitz_and_exact_milp_baseline.ipynb) — Diversification, covariance geometry & exact classical MILP ground truth
2. [02_qubo_ising_and_qaoa_statevector.ipynb](02_financial_portfolio/02_qubo_ising_and_qaoa_statevector.ipynb) — Binary-to-QUBO energy valleys & exact pure-NumPy QAOA statevector
3. [03_cvar_tail_aggregation_and_honest_benchmarks.ipynb](02_financial_portfolio/03_cvar_tail_aggregation_and_honest_benchmarks.ipynb) — CVaR-$\alpha$ tail focus & honest runtime comparison vs. classical MILP
4. [04_ising_coupling_matrix_and_energy_landscape.ipynb](02_financial_portfolio/04_ising_coupling_matrix_and_energy_landscape.ipynb) — Exact $x_i = (1-Z_i)/2$ derivation: why stock correlations become qubit couplers
5. [05_noise_shots_and_scaling_to_larger_portfolios.ipynb](02_financial_portfolio/05_noise_shots_and_scaling_to_larger_portfolios.ipynb) — Gate-count scaling (`8 -> 100` assets) & depolarizing hardware noise

## Track 03 — Logistics Routing & QUBO Penalties (`03_logistics_routing/`)
1. [01_tsp_graph_and_exact_baseline.ipynb](03_logistics_routing/01_tsp_graph_and_exact_baseline.ipynb) — Hub distance matrices, exact optimal tour & factorial explosion
2. [02_9qubit_assignment_qubo_encoding.ipynb](03_logistics_routing/02_9qubit_assignment_qubo_encoding.ipynb) — 3x3 binary light-switch matrix & hard permutation constraints
3. [03_penalty_phase_transition_and_precision.ipynb](03_logistics_routing/03_penalty_phase_transition_and_precision.ipynb) — Sweeping Penalty $A$: infeasibility collapse vs. hardware precision loss
4. [04_classical_2opt_heuristics_vs_qubo_scaling.ipynb](03_logistics_routing/04_classical_2opt_heuristics_vs_qubo_scaling.ipynb) — Building 2-Opt local search from scratch vs. $(N-1)^2$ qubit scaling
5. [05_constraint_preserving_mixers_and_slack_free_ideas.ipynb](03_logistics_routing/05_constraint_preserving_mixers_and_slack_free_ideas.ipynb) — Why permutation-preserving SWAP/XY mixers avoid 98.8% wasted Hilbert space

## Track 04 — Molecular Ground-State Chemistry (`04_molecular_chemistry/`)
1. [01_sto3g_ab_initio_integrals_from_scratch.ipynb](04_molecular_chemistry/01_sto3g_ab_initio_integrals_from_scratch.ipynb) — First-principles STO-3G Gaussian integrals & equilibrium energy well
2. [02_hartree_fock_failure_and_vqe_ansatz.ipynb](04_molecular_chemistry/02_hartree_fock_failure_and_vqe_ansatz.ipynb) — Why Restricted Hartree-Fock breaks on dissociation & how UCCSD-VQE fixes it
3. [03_noisy_sqd_subspace_diagonalization.ipynb](04_molecular_chemistry/03_noisy_sqd_subspace_diagonalization.ipynb) — Filtering bit-flip hardware noise via particle-conserving SQD (`< 1.6 mHa`)
4. [04_jordan_wigner_pauli_decomposition_and_measurement.ipynb](04_molecular_chemistry/04_jordan_wigner_pauli_decomposition_and_measurement.ipynb) — Trace projection into 6 Pauli strings (`II..YY`) & simultaneous measurement groups
5. [05_entanglement_entropy_and_scaling_active_spaces.ipynb](04_molecular_chemistry/05_entanglement_entropy_and_scaling_active_spaces.ipynb) — Von Neumann entanglement entropy (`0.10 -> 0.96 bits`) along a breaking bond

## Execute & Verify All 20 Notebooks Locally
```powershell
python scripts/run_notebooks.py
```
