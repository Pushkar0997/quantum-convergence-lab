"""Lightweight local verification runner (<15s on 7.77 GB RAM Windows)."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ANTI_SLOP = Path(r"C:\Users\Dell\.gemini\config\hooks\anti_slop_check.py")


def run_step(label: str, cmd: list[str]) -> int:
    print(f"==> {label}: {' '.join(cmd)}")
    return subprocess.run(cmd, cwd=ROOT).returncode


def main() -> int:
    py = sys.executable
    if run_step("Spec lint", [py, "scripts/spec_lint.py"]) != 0:
        return 1
    if ANTI_SLOP.is_file():
        targets = [d for d in ("src", "tests", "site") if (ROOT / d).exists()]
        if targets and run_step("Anti-AI-Slop check", [py, str(ANTI_SLOP), *targets]) != 0:
            return 1
    tests_dir = ROOT / "tests"
    if tests_dir.is_dir() and any(tests_dir.glob("test_*.py")):
        if run_step("Pytest suite", [py, "-m", "pytest", "-v", "--tb=short"]) != 0:
            return 1
    print("Verification passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
