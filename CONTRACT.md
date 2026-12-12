# System Contract & Invariants — Quantum Convergence Lab

## 1. Scope & Non-Goals
- **Objective:** Deliver reproducible, pure-Python (`numpy` + `scipy`) classical-vs-quantum benchmark engines, pytest verification, four self-contained Jupyter learning notebooks, and a static 3D interactive GitHub Pages website backed exclusively by generated Python benchmark traces.
- **Non-Goals:** Never fabricate synthetic quantum speedups or hardcode unverified metrics in UI JavaScript. Never depend on paid APIs, live databases, or Linux-only compiled packages for local Windows execution.

## 2. Hard Invariants

### INV-01
Every benchmark number displayed on the interactive GitHub Pages site MUST originate from `site/data/benchmarks.json` generated deterministically by `python -m qclab.export_traces` with locked random seeds.

### INV-02
Every quantum or QUBO solver (`portfolio`, `routing`, `molecular`) MUST run alongside an exact classical baseline (`scipy.optimize.milp` / exact enumeration, exact TSP tour, exact FCI diagonalization) and report an honest engineering verdict without weakening the classical baseline.

### INV-03
All four benchmark modules and the full `pytest` suite MUST run natively on Windows Python 3.10+ (`numpy` + `scipy` only) in `< 15s` with `0` failures and deterministic repeatability under locked seeds.

### INV-04
All four Jupyter notebooks under `notebooks/` MUST execute cleanly end-to-end against `src/qclab/` with verified outputs and passing self-check assertions.

### INV-05
The interactive 3D website under `site/` MUST pass `anti_slop_check.py` (0 errors), render cleanly with `0` console errors and `0` horizontal overflow at `1440x900` and `390x844`, and degrade gracefully if WebGL is unavailable.
