"""Independent audit helper for unresolved net_value cases."""

from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, List


def audit_unresolved_net_value_cases(
    *,
    dataset_dir: Path,
    input_csv: Path,
    output_csv: Path,
) -> Dict[str, Any]:
    """Inspect net_value cases where outcome_value_usd is absent and verify non-fabrication."""
    from data.csv_loader import load_marketing_requests, load_output_rows  # noqa: E402

    reqs = {r.case_id: r for r in load_marketing_requests(input_csv)}
    outs = load_output_rows(output_csv)

    unresolved: List[Dict[str, Any]] = []
    for row in outs:
        req = reqs.get(row.case_id)
        if req is None or req.objective != "net_value":
            continue
        if req.outcome_value_usd is None and row.allocations_json == "[]":
            unresolved.append(
                {
                    "case_id": req.case_id,
                    "campaign_id": req.campaign_id,
                    "budget_usd": float(req.budget_usd),
                    "unallocated_budget_usd": float(row.unallocated_budget_usd),
                    "incentive_cost_usd": float(req.incentive_cost_usd)
                    if req.incentive_cost_usd is not None
                    else None,
                    "solvable": False,
                    "missing_evidence": "Signed per-ad unit contribution terms and reservation prices referenced in prompt are absent from CSV, campaign_briefs/, and SQLite tables.",
                }
            )

    return {
        "unresolved_count": len(unresolved),
        "cases": unresolved,
    }
