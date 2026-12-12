# Quantum Convergence Lab

**Live Interactive 3D & 2D Studio (Plain English + Technical Modes):** https://pushkar0997.github.io/quantum-convergence-lab/

Open-research classical-vs-quantum benchmark suite, zero-dependency Python CLI (`python -m qclab`), **12 modular pre-executed Jupyter learning notebooks** (3 progressive modules per domain), and a **dual-mode interactive 3D+2D scientific playground** covering Post-Quantum Cryptography, Financial Portfolio Optimization, Logistics Routing QUBO, and First-Principles Molecular Chemistry.

> Every metric displayed on the live website is generated deterministically by `python -m qclab export --seed 42` (`site/data/benchmarks.json`) and verified by `pytest` (`13/13` passing).

---

## Dual-Mode Interactive Playground (`site/`)

- **Plain English (Explorer) Mode:** Everyday analogies, 1-click real-world scenarios, live *"What Just Happened & Why"* cause-and-effect narrator, hands-on portfolio asset builder, clickable 3x3 QUBO switchboard, and manual VQE dial.
- **Technical (Researcher) Mode (`?mode=technical`):** Full equations, Mosca $M = Z - (X + Y)$ manifold, Markowitz QUBO/Ising formulations, exact HiGHS MILP vs. CVaR-QAOA 2Q gate counts, 512-state QUBO spectral spans, and ab-initio STO-3G $H_2$ FCI vs. VQE/SQD (`1.6 mHa`).

---

## Verified Benchmark Summary (Seed `42`, Python `3.13.7`, NumPy `2.3.3`, SciPy `1.16.3`)

| Track | Domain | Classical Baseline | Quantum / PQC Result | Modular Notebooks (3 per Track) |
| :--- | :--- | :--- | :--- | :--- |
| **01** | **Post-Quantum Cryptography** | X25519 + ECDSA P-256 (`192 B`) | `X25519MLKEM768` + `ML-DSA-65` (`7,597 B`, fits `14.6 KB` TCP initcwnd) | [01.1 Mosca](notebooks/01_pqc_cryptography/01_hndl_and_mosca_inequality.ipynb) · [01.2 FIPS Wire](notebooks/01_pqc_cryptography/02_nist_fips_203_204_205_wire_budgets.ipynb) · [01.3 AST Scan](notebooks/01_pqc_cryptography/03_ast_crypto_scanner_and_migration.ipynb) |
| **02** | **Financial Portfolio & CVaR** | Exact Enumeration + HiGHS MILP (`N=8, B=4`, `~8 ms`) | Statevector CVaR-QAOA (`p=2, alpha=0.25`): `approx_ratio=1.0`, `97.8%` feasible | [02.1 Markowitz](notebooks/02_financial_portfolio/01_markowitz_and_exact_milp_baseline.ipynb) · [02.2 QAOA](notebooks/02_financial_portfolio/02_qubo_ising_and_qaoa_statevector.ipynb) · [02.3 CVaR](notebooks/02_financial_portfolio/03_cvar_tail_aggregation_and_honest_benchmarks.ipynb) |
| **03** | **Logistics Routing (TSP QUBO)** | Exact 4-Hub Optimal Tour | `A=0.5` infeasible (`0` valid); `A=8.0` recovers `100.0%` feasible / `88.0%` exact | [03.1 TSP Graph](notebooks/03_logistics_routing/01_tsp_graph_and_exact_baseline.ipynb) · [03.2 9-Qubit QUBO](notebooks/03_logistics_routing/02_9qubit_assignment_qubo_encoding.ipynb) · [03.3 Penalties](notebooks/03_logistics_routing/03_penalty_phase_transition_and_precision.ipynb) |
| **04** | **Molecular Chemistry ($H_2$)** | Ab-initio Exact FCI (`-1.1373 Ha` at `0.74 A`) vs. RHF (`221.3 mHa` max err) | UCCSD-VQE (`0.000 mHa`) & Noisy SQD (`0.000 mHa` vs. `1.6 mHa` chemical accuracy) | [04.1 STO-3G](notebooks/04_molecular_chemistry/01_sto3g_ab_initio_integrals_from_scratch.ipynb) · [04.2 VQE](notebooks/04_molecular_chemistry/02_hartree_fock_failure_and_vqe_ansatz.ipynb) · [04.3 SQD](notebooks/04_molecular_chemistry/03_noisy_sqd_subspace_diagonalization.ipynb) |

---

## Quickstart & CLI (`python -m qclab`)

```powershell
# Install editable package (pure numpy + scipy; pytest for dev)
pip install -e ".[dev]"

# Run individual domain benchmarks from CLI
python -m qclab mosca --x 10 --y 4 --z 10
python -m qclab portfolio --risk-aversion 1.5 --alpha 0.25
python -m qclab routing --seed 42
python -m qclab molecule --bond 2.40

# Regenerate site/data/benchmarks.json & run full verification + all 12 notebooks
python -m qclab export --seed 42
python scripts/verify.py
python scripts/run_notebooks.py

# Launch interactive 3D+2D website locally
python -m http.server 8000 --directory site
```

## License

MIT License — Copyright (c) 2026 **Pushkar Kumar**.
