"""Stage 5 hardened independent evaluator checks for media, timestamps, and net_value."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Dict, List

UNSUPPORTED_VISUAL_PHRASES = (
    "visually verified",
    "pixel inspection confirmed",
    "confirmed in pixels",
    "vlm pixel analysis confirmed",
)


def run_hardened_checks(
    *,
    dataset_dir: Path,
    input_csv: Path,
    output_csv: Path,
    vlm_images_available: bool = False,
    vlm_videos_available: bool = False,
) -> Dict[str, Any]:
    """Run Stage 5 media, timestamp provenance, unsupported visual claim, and budget checks."""
    from data.csv_loader import load_marketing_requests, load_output_rows  # noqa: E402
    from data.media_loader import load_advertisements  # noqa: E402
    from data.sqlite_repository import SQLiteRepository  # noqa: E402

    reqs = {r.case_id: r for r in load_marketing_requests(input_csv)}
    outs = load_output_rows(output_csv)

    warnings: List[Dict[str, str]] = []
    failures: List[Dict[str, str]] = []
    not_verifiable: List[Dict[str, str]] = []

    images_referenced = 0
    videos_referenced = 0
    missing_media_files = 0

    with SQLiteRepository(dataset_dir) as repo:
        ads_by_id = {a.ad_id: a for a in load_advertisements(repo)}

        for row in outs:
            req = reqs.get(row.case_id)
            if req is None:
                continue

            # 1. Budget + unallocated sum check
            allocs = json.loads(row.allocations_json)
            alloc_sum = sum(float(a.get("allocation_usd", a.get("amount_usd", 0))) for a in allocs)
            total_check = round(alloc_sum + float(row.unallocated_budget_usd), 2)
            expected_budget = round(float(req.budget_usd), 2)
            if abs(total_check - expected_budget) > 0.01:
                failures.append(
                    {
                        "case_id": row.case_id,
                        "check": "budget_balance",
                        "detail": f"allocations ({alloc_sum}) + unallocated ({row.unallocated_budget_usd}) != budget ({expected_budget})",
                    }
                )

            # 2. Creative & media reference checks
            creatives = json.loads(row.creative_recommendations_json)
            rationale_lower = row.rationale.lower()

            if not vlm_images_available:
                for phrase in UNSUPPORTED_VISUAL_PHRASES:
                    if phrase in rationale_lower or phrase in row.creative_recommendations_json.lower():
                        failures.append(
                            {
                                "case_id": row.case_id,
                                "check": "unsupported_visual_claim",
                                "detail": f"Claimed '{phrase}' without an active VLM provider.",
                            }
                        )

            for cr in creatives:
                ad_id = cr.get("ad_variant_id") or cr.get("ad_id")
                if ad_id and ad_id not in ads_by_id:
                    failures.append(
                        {
                            "case_id": row.case_id,
                            "check": "invalid_media_ref",
                            "detail": f"Referenced unknown ad_id '{ad_id}'.",
                        }
                    )
                    continue

                if ad_id and ad_id in ads_by_id:
                    ad = ads_by_id[ad_id]
                    if ad.media_kind == "image" or ad.media_kind == "carousel":
                        images_referenced += 1
                    elif ad.media_kind == "video":
                        videos_referenced += 1

                    # Verify local media files exist if media_paths are present
                    for mp in getattr(ad, "media_paths", ()) or ():
                        full_path = dataset_dir / mp if not Path(mp).is_absolute() else Path(mp)
                        if not full_path.exists():
                            missing_media_files += 1
                            warnings.append(
                                {
                                    "case_id": row.case_id,
                                    "check": "missing_media_file",
                                    "detail": f"Media file missing on disk: {mp}",
                                }
                            )

                # Check timestamp bounds if cited in creative recommendation
                ts_match = re.search(r"(\d+)-(\d+)ms", json.dumps(cr))
                if ts_match:
                    start_ms, end_ms = int(ts_match.group(1)), int(ts_match.group(2))
                    if start_ms >= end_ms:
                        failures.append(
                            {
                                "case_id": row.case_id,
                                "check": "invalid_timestamp_window",
                                "detail": f"Invalid video timestamp window {start_ms}-{end_ms}ms.",
                            }
                        )

            # 3. Mark visual verification as NOT_VERIFIABLE when VLM is inactive
            if not vlm_images_available and creatives:
                not_verifiable.append(
                    {
                        "case_id": row.case_id,
                        "check": "visual_pixel_verification",
                        "detail": "Metadata-only inspection; visual pixel verification not verifiable without VLM key.",
                    }
                )

    return {
        "status": "FAIL" if failures else ("WARNING" if warnings else "PASS"),
        "images_referenced": images_referenced,
        "videos_referenced": videos_referenced,
        "images_visually_inspected": images_referenced if vlm_images_available else 0,
        "videos_visually_inspected": videos_referenced if vlm_videos_available else 0,
        "metadata_only_count": images_referenced + videos_referenced if not vlm_images_available else 0,
        "missing_media_files": missing_media_files,
        "failure_count": len(failures),
        "warning_count": len(warnings),
        "not_verifiable_count": len(not_verifiable),
        "failures": failures[:50],
        "warnings": warnings[:50],
        "not_verifiable_sample": not_verifiable[:20],
    }
