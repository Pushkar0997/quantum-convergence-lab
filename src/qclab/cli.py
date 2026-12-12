"""Zero-dependency CLI entrypoint for Quantum Convergence Lab (`python -m qclab`)."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Sequence

import numpy as np

from .export_traces import generate_all_benchmarks
from .molecular import solve_bond_point
from .portfolio import solve_exact_classical, solve_qaoa_cvar
from .pqc import mosca_risk, scan_source_code
from .routing import run_routing_benchmark


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="qclab",
        description="Quantum Convergence Lab CLI — run classical-vs-quantum benchmarks and PQC scans.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_exp = sub.add_parser("export", help="Run all 4 benchmarks and write site/data/benchmarks.json")
    p_exp.add_argument("--seed", type=int, default=42)

    p_mosca = sub.add_parser("mosca", help="Evaluate Mosca's Inequality (X + Y > Z)")
    p_mosca.add_argument("--x", type=float, required=True, help="Data shelf-life in years")
    p_mosca.add_argument("--y", type=float, required=True, help="Migration duration in years")
    p_mosca.add_argument("--z", type=float, default=10.0, help="CRQC arrival horizon in years")

    p_scan = sub.add_parser("scan", help="Scan a source file for quantum-vulnerable crypto patterns")
    p_scan.add_argument("path", type=Path, help="Path to source file")

    p_pf = sub.add_parser("portfolio", help="Compare exact MILP vs. CVaR-QAOA on N=8 assets")
    p_pf.add_argument("--risk-aversion", type=float, default=1.5)
    p_pf.add_argument("--budget", type=int, default=4)
    p_pf.add_argument("--alpha", type=float, default=0.25)
    p_pf.add_argument("--seed", type=int, default=42)

    p_rt = sub.add_parser("routing", help="Run 9-qubit TSP QUBO penalty sweep")
    p_rt.add_argument("--seed", type=int, default=42)

    p_mol = sub.add_parser("molecule", help="Solve ab-initio STO-3G H2 at bond length R (Angstrom)")
    p_mol.add_argument("--bond", type=float, default=0.74)
    p_mol.add_argument("--seed", type=int, default=42)

    return parser


def main(argv: Sequence[str] | None = None) -> int:
    args = build_parser().parse_args(argv)

    if args.command == "export":
        data = generate_all_benchmarks(seed=args.seed)
        print(json.dumps({k: v["honest_verdict"] for k, v in data["labs"].items()}, indent=2))
        return 0

    if args.command == "mosca":
        print(json.dumps(mosca_risk(args.x, args.y, args.z), indent=2))
        return 0

    if args.command == "scan":
        if not args.path.is_file():
            raise SystemExit(f"File not found: {args.path}")
        print(json.dumps(scan_source_code(args.path.read_text(encoding="utf-8")), indent=2))
        return 0

    if args.command == "portfolio":
        out = {
            "classical": solve_exact_classical(args.risk_aversion, args.budget),
            "qaoa_cvar": solve_qaoa_cvar(args.risk_aversion, args.budget, cvar_alpha=args.alpha, seed=args.seed),
        }
        # Omit verbose 24-row frontier list from concise CLI output
        out["classical"].pop("frontier_samples", None)
        print(json.dumps(out, indent=2))
        return 0

    if args.command == "routing":
        res = run_routing_benchmark(seed=args.seed)
        print(json.dumps({"exact": res["exact_baseline"], "sweet_spot": res["sweet_spot_penalty"], "verdict": res["honest_verdict"]}, indent=2))
        return 0

    if args.command == "molecule":
        res = solve_bond_point(args.bond, rng=np.random.default_rng(args.seed))
        print(json.dumps(res, indent=2))
        return 0

    return 1


if __name__ == "__main__":
    raise SystemExit(main())
