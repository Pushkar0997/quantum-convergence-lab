# Quantum Convergence Lab

**Live Interactive 3D Playground:** https://pushkar0997.github.io/quantum-convergence-lab/

Open-research classical-vs-quantum benchmark suite, four executed hands-on Jupyter learning notebooks, and an interactive 3D Three.js scientific playground covering Post-Quantum Cryptography, Financial Portfolio Optimization, Logistics Routing QUBO, and First-Principles Molecular Chemistry.

> Every metric displayed on the live website is generated deterministically by `python -m qclab.export_traces` (`site/data/benchmarks.json`, locked seed `42`) and verified by `pytest` (`11/11` passing).

---

## Verified Benchmark Summary (Seed `42`, Python `3.13.7`, NumPy `2.3.3`, SciPy `1.16.3`)

| Lab | Domain | Classical Baseline | Quantum / PQC Result | Honest Engineering Verdict | Notebook |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | **Post-Quantum Cryptography** | X25519 + ECDSA P-256 (`192 B`) | `X25519MLKEM768` + `ML-DSA-65` (`7,597 B`, `39.6x`) | Fits inside a single `14.6 KB` TCP initcwnd; Mosca $X+Y>Z$ makes CBOM discovery urgent today | [01_pqc_mosca_and_cbom.ipynb](notebooks/01_pqc_cryptography/01_pqc_mosca_and_cbom.ipynb) |
| **02** | **Financial Portfolio & CVaR** | Exact Enumeration + HiGHS MILP (`5.88 ms`, `N=8, B=4`) | Statevector CVaR-QAOA (`p=2, alpha=0.25`): `approx_ratio=1.0`, `97.8%` feasible | Exact MILP is `~27.6x` faster at `N=8`; CVaR-QAOA is valuable for algorithmic research on non-convex constraints, not NISQ speedup | [02_portfolio_milp_vs_cvar_qaoa.ipynb](notebooks/02_financial_portfolio/02_portfolio_milp_vs_cvar_qaoa.ipynb) |
| **03** | **Logistics Routing (TSP QUBO)** | Exact 4-Hub Optimal Tour | 9-Qubit QUBO penalty sweep (`A = 0.5..14.0`): `A=0.5` infeasible (`0` valid constraints); `A=8.0` hits `100.0%` feasible / `88.0%` exact | Penalty calibration is make-or-break; excessive `A=14.0` compresses hardware precision while classical exact/OR-Tools dominate `N<=100` | [03_routing_tsp_qubo_penalties.ipynb](notebooks/03_logistics_routing/03_routing_tsp_qubo_penalties.ipynb) |
| **04** | **Molecular Chemistry ($H_2$ STO-3G)** | Ab-initio Exact FCI (`-1.1373 Ha` at `0.74 A`) vs. RHF (`221.3 mHa` max error) | UCCSD-VQE (`0.000 mHa` max error) & SQD (`0.000 mHa` max error vs. `1.6 mHa` threshold) | Both recover exact FCI across dissociation; 2-qubit $H_2$ is classically trivial — frontier value lies in scaling SQD to `>40` active orbitals | [04_molecular_fci_vs_vqe_sqd.ipynb](notebooks/04_molecular_chemistry/04_molecular_fci_vs_vqe_sqd.ipynb) |

---

## Repository Structure

```text
quantum-convergence-lab/
├── src/qclab/                 # Pure NumPy + SciPy engines (pqc, portfolio, routing, molecular, export_traces)
├── tests/                     # 11 pytest verification checks (Hermitian, variational bounds, exact optimums, determinism)
├── notebooks/                 # 4 domain-organized executed Jupyter learning notebooks + curriculum index
│   ├── 01_pqc_cryptography/
│   ├── 02_financial_portfolio/
│   ├── 03_logistics_routing/
│   └── 04_molecular_chemistry/
├── site/                      # Static 3D Three.js interactive playground deployed to GitHub Pages
│   ├── index.html
│   ├── styles.css
│   ├── scenes3d.js
│   ├── app.js
│   └── data/benchmarks.json   # Deterministic Python-generated trace backing all UI charts & tables
└── scripts/                   # verify.py, spec_lint.py, run_notebooks.py
```

---

## Run Locally (Windows / macOS / Linux — Pure NumPy & SciPy)

```powershell
# 1. Install in editable mode (only numpy + scipy; pytest for tests)
pip install -e ".[dev]"

# 2. Regenerate verified benchmark traces
python -m qclab.export_traces

# 3. Run full test suite & spec checks
python scripts/verify.py

# 4. Execute & verify all 4 Jupyter learning notebooks
python scripts/run_notebooks.py

# 5. Launch the 3D interactive website locally
python -m http.server 8000 --directory site
```

## License

MIT License — Copyright (c) 2026 **Pushkar Kumar**.
