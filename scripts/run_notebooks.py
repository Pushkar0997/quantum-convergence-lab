"""Execute and verify all Jupyter notebooks under notebooks/ in pure Python (no jupyter needed)."""

from __future__ import annotations

import contextlib
import io
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))


def execute_notebook(nb_path: Path, write_outputs: bool = False) -> int:
    nb = json.loads(nb_path.read_text(encoding="utf-8"))
    ns: dict = {"__name__": "__main__"}
    exec_count = 0
    for cell in nb.get("cells", []):
        if cell.get("cell_type") != "code":
            continue
        exec_count += 1
        code = "".join(cell.get("source", []))
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            exec(compile(code, str(nb_path), "exec"), ns)
        out_text = buf.getvalue()
        if write_outputs:
            cell["execution_count"] = exec_count
            cell["outputs"] = (
                [{"output_type": "stream", "name": "stdout", "text": out_text.splitlines(keepends=True)}]
                if out_text
                else []
            )
    if write_outputs:
        nb_path.write_text(json.dumps(nb, indent=2) + "\n", encoding="utf-8", newline="\n")
    return exec_count


def main() -> int:
    write_flag = "--write" in sys.argv
    notebooks = sorted((ROOT / "notebooks").rglob("*.ipynb"))
    if not notebooks:
        print("No notebooks found.")
        return 1
    for nb_path in notebooks:
        n_cells = execute_notebook(nb_path, write_outputs=write_flag)
        print(f"[PASS] {nb_path.relative_to(ROOT)} ({n_cells} code cells executed)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
