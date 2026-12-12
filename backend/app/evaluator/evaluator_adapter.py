"""Adapter bridging Flask to the independent challenge evaluator (code/evaluation/main.py)."""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List


def _ensure_challenge_code_on_path(challenge_dir: str | Path) -> Path:
    code_dir = Path(challenge_dir).resolve() / "code"
    if not code_dir.exists():
        raise FileNotFoundError(f"Challenge evaluator code directory not found: {code_dir}")
    code_str = str(code_dir)
    if code_str not in sys.path:
        sys.path.insert(0, code_str)
    return code_dir


def execute_challenge_evaluator(
    *,
    challenge_dir: str | Path,
    dataset_dir: str | Path,
    input_csv: str | Path,
    output_csv: str | Path,
    report_path: str | Path,
) -> Dict[str, Any]:
    """Run the independent challenge evaluator and return structured verdicts + summary."""
    _ensure_challenge_code_on_path(challenge_dir)
    from evaluation.main import evaluate_output_csv  # noqa: E402

    rep_path = Path(report_path).resolve()
    rep_path.parent.mkdir(parents=True, exist_ok=True)

    exit_code, verdicts = evaluate_output_csv(
        dataset_dir=Path(dataset_dir).resolve(),
        input_csv=Path(input_csv).resolve(),
        output_csv=Path(output_csv).resolve(),
        report_path=rep_path,
    )

    total = len(verdicts)
    passed = sum(1 for v in verdicts if v.verdict == "PASS")
    failed = total - passed
    evidence_passed = sum(1 for v in verdicts if v.evidence_ok)
    reasoning_passed = sum(1 for v in verdicts if v.reasoning_ok)
    decision_passed = sum(1 for v in verdicts if v.decision_ok)

    case_rows: List[Dict[str, Any]] = [
        {
            "case_id": v.case_id,
            "verdict": v.verdict,
            "evidence_ok": 1 if v.evidence_ok else 0,
            "reasoning_ok": 1 if v.reasoning_ok else 0,
            "decision_ok": 1 if v.decision_ok else 0,
            "reason": v.reason,
        }
        for v in verdicts
    ]

    summary = {
        "exit_code": exit_code,
        "total_cases": total,
        "passed_cases": passed,
        "failed_cases": failed,
        "warning_count": 0,
        "evidence_passed": evidence_passed,
        "reasoning_passed": reasoning_passed,
        "decision_passed": decision_passed,
        "schema_valid": exit_code == 0 or failed == 0,
    }

    return {
        "summary": summary,
        "cases": case_rows,
        "report_path": str(rep_path),
    }
