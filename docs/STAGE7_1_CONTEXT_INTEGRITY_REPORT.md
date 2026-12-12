# Stage 7.1 — Dataset, Agent Run and Evaluation Context Integrity Report

## 1. Root Cause
- **Backend (`_resolve_context()`):** Previously, when an explicit `run_id` or `eval_id` was passed alongside `dataset_id`, `_resolve_context()` verified existence by ID only and did **not** verify that `run.dataset_id == ds.id`, `ev.dataset_id == ds.id`, or `ev.agent_run_id == run.id`.
- **Frontend (`DataContext.jsx` & `useLiveData.js`):** Previously, switching `selectedDatasetId` reset `selectedRunId` inside a `useEffect` on the subsequent render, allowing a single render cycle with a mismatched `(newDatasetId, oldRunId)` pair, and `useLiveQuery` retained previous `data` while loading the new dataset.

## 2. Files Changed
- [live_data_service.py](file:///c:/Users/Joel3/OneDrive/Desktop/Project/CampaignPilot-AI/backend/app/services/live_data_service.py)
- [live_data.py](file:///c:/Users/Joel3/OneDrive/Desktop/Project/CampaignPilot-AI/backend/app/routes/live_data.py)
- [test_stage7_live_data.py](file:///c:/Users/Joel3/OneDrive/Desktop/Project/CampaignPilot-AI/backend/tests/test_stage7_live_data.py)
- [DataContext.jsx](file:///c:/Users/Joel3/OneDrive/Desktop/Project/CampaignPilot-AI/frontend/src/context/DataContext.jsx)
- [useLiveData.js](file:///c:/Users/Joel3/OneDrive/Desktop/Project/CampaignPilot-AI/frontend/src/hooks/useLiveData.js)
- [STAGE7_1_CONTEXT_INTEGRITY_REPORT.md](file:///c:/Users/Joel3/OneDrive/Desktop/Project/CampaignPilot-AI/docs/STAGE7_1_CONTEXT_INTEGRITY_REPORT.md)

## 3. Backend Validation Rules
Added `ContextMismatchError(ValueError)` in `_resolve_context()` and mapped it to HTTP `400 Bad Request` across all live endpoints (`/api/campaigns`, `/api/campaigns/<id>`, `/api/analytics`, `/api/creatives`, `/api/experiments`, `/api/recommendations`, `/api/reports`, `/api/media/<path>`):
1. Explicit `run_id` must exist (`404` otherwise) and satisfy `run["dataset_id"] == ds["id"]` (`400` otherwise).
2. Explicit `eval_id` must exist (`404` otherwise), satisfy `ev["dataset_id"] == ds["id"]` (`400` otherwise), and when a run is selected, satisfy `ev["agent_run_id"] == run["id"]` (`400` otherwise).
3. When omitted, `_resolve_context()` automatically selects the latest `completed` run for `ds["id"]` and the latest `completed` evaluation matching both `run["id"]` and `ds["id"]`.
4. Explicit invalid or mismatched IDs are never silently substituted.

## 4. Frontend Context Fixes
- **`DataContext.jsx`:** Computes `selectedRunId` synchronously against `completedRunsForDataset` so an incompatible `runId` from a previous dataset is never exposed during dataset switches; `setSelectedDatasetId` also updates `selectedRunIdState` synchronously.
- **`useLiveData.js`:** Clears `data` to `null` immediately when `selectedDatasetId` or `selectedRunId` changes and uses `AbortController` to cancel stale in-flight requests.

## 5. Regression & Reconciliation Test Results
- **Backend `pytest`:** `23 passed in 39.29s` (including `test_strict_context_relationship_validation_and_auto_resolution` verifying valid pairs, cross-dataset run/eval rejections with HTTP `400`, cross-run eval rejections with HTTP `400`, missing IDs with HTTP `404`, automatic latest-completed resolution, and `allocated + unallocated == total_request_budget` on both 37-case and 500-case runs).
- **Frontend Production Build (`npm run build`):** Succeeded (`vite build`).

## 6. Remaining Limitations
- Standalone challenge-agent tests (`69 passed`) were not re-run in Stage 7.1 because `hackerrank-orchestrate-december26` was not modified.
- Browser UI QA was not re-run in Stage 7.1; frontend changes were verified via `vite build` and code inspection.
