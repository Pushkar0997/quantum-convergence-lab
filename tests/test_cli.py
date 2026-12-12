"""Tests for `qclab` CLI subcommands and richer interactive trace fields."""

import json
from pathlib import Path

from qclab.cli import main as cli_main


def test_cli_mosca_and_molecule_and_scan(capsys, tmp_path: Path) -> None:
    rc = cli_main(["mosca", "--x", "8", "--y", "3", "--z", "10"])
    assert rc == 0
    mosca_out = json.loads(capsys.readouterr().out)
    assert mosca_out["exposed_today"] is True
    assert mosca_out["safety_margin_years"] == -1.0

    rc2 = cli_main(["molecule", "--bond", "0.74"])
    assert rc2 == 0
    mol_out = json.loads(capsys.readouterr().out)
    assert -1.145 < mol_out["fci_hartree"] < -1.130
    assert mol_out["prob_bonding_01"] > 0.95
    assert abs((mol_out["prob_bonding_01"] + mol_out["prob_antibonding_10"]) - 1.0) < 1e-3

    sample = tmp_path / "demo.py"
    sample.write_text('alg = "RS256"\nkex = "X25519MLKEM768"\n', encoding="utf-8")
    rc3 = cli_main(["scan", str(sample)])
    assert rc3 == 0
    scan_out = json.loads(capsys.readouterr().out)
    assert {f["severity"] for f in scan_out} >= {"CRITICAL_RSA_ECC", "PQC_COMPLIANT"}


def test_cli_portfolio_and_routing(capsys) -> None:
    rc = cli_main(["portfolio", "--risk-aversion", "1.5", "--alpha", "0.25"])
    assert rc == 0
    pf = json.loads(capsys.readouterr().out)
    assert pf["classical"]["highs_verified"] is True
    assert pf["qaoa_cvar"]["feasibility_rate"] > 0.5

    rc2 = cli_main(["routing", "--seed", "42"])
    assert rc2 == 0
    rt = json.loads(capsys.readouterr().out)
    assert rt["sweet_spot"] >= 3.0
