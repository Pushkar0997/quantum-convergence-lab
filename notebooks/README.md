# Interactive Learning Curriculum (`notebooks/`)

Work through these four self-contained Jupyter notebooks in order (each runs in `< 10s` on CPU with only `numpy` and `scipy`, and includes pre-executed outputs + self-check assertions):

| # | Domain | Notebook | Core Concept | Est. Time |
| :--- | :--- | :--- | :--- | :--- |
| 01 | Post-Quantum Cryptography | [01_pqc_mosca_and_cbom.ipynb](01_pqc_cryptography/01_pqc_mosca_and_cbom.ipynb) | Mosca $X+Y>Z$, NIST FIPS 203/204/205 wire overhead, AST crypto scanning | 20 min |
| 02 | Financial Optimization | [02_portfolio_milp_vs_cvar_qaoa.ipynb](02_financial_portfolio/02_portfolio_milp_vs_cvar_qaoa.ipynb) | Markowitz QUBO, Exact HiGHS MILP baseline vs. CVaR-QAOA statevector | 25 min |
| 03 | Logistics Routing | [03_routing_tsp_qubo_penalties.ipynb](03_logistics_routing/03_routing_tsp_qubo_penalties.ipynb) | 9-qubit TSP QUBO penalty scaling, feasibility collapse vs. exact tour | 20 min |
| 04 | Molecular Chemistry | [04_molecular_fci_vs_vqe_sqd.ipynb](04_molecular_chemistry/04_molecular_fci_vs_vqe_sqd.ipynb) | Ab-initio STO-3G $H_2$ integrals, HF dissociation failure, VQE & SQD (`1.6 mHa`) | 25 min |

## Run & Verify All Notebooks Locally
```powershell
python scripts/run_notebooks.py
```
