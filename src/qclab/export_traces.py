"""Deterministically execute all 4 benchmark engines and export site/data/benchmarks.json."""

from __future__ import annotations

import json
import platform
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import scipy

from .molecular import run_molecular_benchmark
from .portfolio import run_portfolio_benchmark
from .pqc import run_pqc_benchmark
from .routing import run_routing_benchmark

DEFAULT_OUT = Path(__file__).resolve().parents[2] / "site" / "data" / "benchmarks.json"


def generate_all_benchmarks(seed: int = 42, output_path: Path = DEFAULT_OUT) -> dict:
    payload = {
        "schema_version": "1.0.0",
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "seed": seed,
        "runtime": {
            "python": platform.python_version(),
            "numpy": np.__version__,
            "scipy": scipy.__version__,
        },
        "labs": {
            "pqc": run_pqc_benchmark(),
            "portfolio": run_portfolio_benchmark(seed=seed),
            "routing": run_routing_benchmark(seed=seed),
            "molecular": run_molecular_benchmark(seed=seed),
        },
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8", newline="\n")
    return payload


def main() -> int:
    data = generate_all_benchmarks()
    print(f"Exported verified benchmarks to {DEFAULT_OUT} ({DEFAULT_OUT.stat().st_size:,} bytes)")
    for key, lab in data["labs"].items():
        print(f"  - {key}: {lab['honest_verdict']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
