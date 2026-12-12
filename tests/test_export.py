"""Tests for deterministic JSON trace export & contract traceability (INV-01-T, INV-04-T, INV-05-T)."""

import json
from pathlib import Path
from typing import Any

from qclab.export_traces import generate_all_benchmarks


def _strip_timing(obj: Any) -> Any:
    if isinstance(obj, dict):
        return {k: _strip_timing(v) for k, v in obj.items() if k not in {"wall_ms", "honest_verdict"}}
    if isinstance(obj, list):
        return [_strip_timing(x) for x in obj]
    return obj


def test_export_traces_deterministic_INV_01_T(tmp_path: Path) -> None:
    out1 = tmp_path / "b1.json"
    out2 = tmp_path / "b2.json"
    d1 = generate_all_benchmarks(seed=42, output_path=out1)
    d2 = generate_all_benchmarks(seed=42, output_path=out2)

    assert out1.is_file()
    parsed = json.loads(out1.read_text(encoding="utf-8"))
    assert set(parsed["labs"].keys()) == {"pqc", "portfolio", "routing", "molecular"}
    assert _strip_timing(d1["labs"]) == _strip_timing(d2["labs"])
    for lab in parsed["labs"].values():
        assert isinstance(lab["honest_verdict"], str) and len(lab["honest_verdict"]) > 20


def test_repo_expected_deliverable_markers_INV_04_T_INV_05_T() -> None:
    root = Path(__file__).resolve().parent.parent
    assert (root / "site" / "data" / "benchmarks.json").is_file()
