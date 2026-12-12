# Verification & Evals Register — Quantum Convergence Lab

| Eval ID | Invariant / Criterion | Automated Test / Evidence | Status |
| :--- | :--- | :--- | :--- |
| INV-01-T | `site/data/benchmarks.json` generated deterministically by `qclab.export_traces` | `tests/test_export.py` (passed) | passed |
| INV-02-T | Exact classical baselines accompany every quantum/QUBO benchmark | `tests/test_portfolio.py`, `tests/test_routing.py`, `tests/test_molecular.py` (passed) | passed |
| INV-03-T | Full `pytest` suite passes natively on Windows in `< 15s` | `11 passed in 9.25s` | passed |
| INV-04-T | All 4 Jupyter notebooks execute cleanly with passing assertions | `scripts/run_notebooks.py` (4/4 notebooks, 16 code cells passed) | passed |
| INV-05-T | `site/` passes `anti_slop_check.py` + `1440x900` & `390x844` live browser QA | `anti_slop_check`: 0 findings + live browser verification | passed |
