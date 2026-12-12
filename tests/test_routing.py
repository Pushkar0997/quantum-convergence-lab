"""Tests for Logistics Routing & QUBO penalty scaling (INV-02-T)."""

from qclab.routing import distance_matrix, run_routing_benchmark, solve_exact_tsp


def test_routing_penalty_tradeoff_and_exact_optimum_INV_02_T() -> None:
    dist = distance_matrix()
    exact = solve_exact_tsp(dist)
    assert exact["tour"][0] == 0
    assert len(exact["tour"]) == 4
    assert exact["tour_length"] > 0.0

    bench = run_routing_benchmark(seed=42)
    by_pen = {row["penalty_a"]: row for row in bench["penalty_sweep"]}
    # Too-small penalty produces an infeasible QUBO ground state
    assert by_pen[0.5]["ground_state_feasible"] is False
    # Properly calibrated penalty recovers feasible exact global optimum
    sweet = by_pen[bench["sweet_spot_penalty"]]
    assert sweet["ground_state_feasible"] is True
    assert sweet["optimality_gap_pct"] == 0.0
    assert sweet["sampled_feasibility_rate"] > 0.5
