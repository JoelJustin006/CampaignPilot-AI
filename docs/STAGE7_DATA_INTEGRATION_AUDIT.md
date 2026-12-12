# Stage 7 — Data Integration Audit

## 1. Existing Data Sources (`hackerrank-orchestrate-december26/dataset/`)
- **CSV Inputs:** `marketing_requests.csv` (`500` scored cases), `sample_marketing_requests.csv` (`37` sample cases).
- **Campaign Briefs:** `30` markdown files in `campaign_briefs/*.md`, each mapping `**Campaign ID** \`campaign_XX\`` to brand, campaign title, narrative, primary metric, qualifying outcome, total budget, testing allowance, and decision deadline.
- **SQLite Evidence Databases (8 files):**
  - `ads.sqlite:ads` (`221` rows) — ad copy, CTA, `media_path`, `ad_source`, `brand`, `campaign_id`
  - `case_scopes.sqlite:case_scopes` (`1239` rows) — `scope_id`, `case_id`, `platform`, `channel`, `country`, `region`, `audience`, `eligible`, `max_spend_usd`
  - `delivery_report.sqlite:delivery_report` (`2155` rows) — `delivery_id`, `scope_id`, `delivery_date`, `impressions`, `clicks`, `interactions`, `video_starts`, `spend_usd`, `ad_id`
  - `outcome_reports.sqlite:outcome_reports` (`4571` rows) — `report_id`, `delivery_id`, `event`, `stage`, `count`, `reported_on`, `settles_on`
  - `secondary_reports.sqlite:secondary_reports` (`2193` rows) — `report_id`, `delivery_id`, `metric`, `numerator`, `denominator`, `window_days`, `reported_on`, `settles_on`
  - `ab_tests.sqlite:ab_tests` (`210` rows) — `comparison_id`, `arm_id`, `delivery_id`, `assignment_method`, `changed_element`, `held_fixed`, `reported_on`
  - `ad_limits.sqlite:ad_limits` (`792` rows) — `limit_id`, `scope_id`, `ad_id`, `max_spend_usd`, `remaining_capacity`, `effective_on`, `reported_on`, `reason`
  - `video_segment_metrics.sqlite:video_segment_metrics` (`594` rows) — `segment_report_id`, `delivery_id`, `segment_start_ms`, `segment_end_ms`, `playbacks_at_start`, `playbacks_at_end`, `cta_clicks`, `reported_on`
- **Local Media (`media/`):** `88` `.jpg` and `.mp4` files across brand subdirectories.

## 2. Existing Backend Endpoints (`backend/app/routes/`)
- `GET /api/health`
- `GET /api/datasets`, `POST /api/datasets/upload`, `GET /api/datasets/:id`
- `GET /api/agent/health`, `GET /api/agent/providers`, `POST /api/agent/run`, `GET /api/agent/runs`, `GET /api/agent/runs/:id`, `GET /api/agent/runs/:id/cases`, `GET /api/agent/runs/:id/cases/:case_id`, `GET /api/agent/runs/:id/output`
- `POST /api/evaluation/run`, `GET /api/evaluation/runs`, `GET /api/evaluation/runs/:id`, `GET /api/evaluation/runs/:id/report`
- `GET /api/exports/output/:run_id`

## 3. Missing Backend Capabilities (To Implement in Stage 7)
- `GET /api/campaigns?dataset_id=...&run_id=...` — Dataset-aware 30-campaign inventory from briefs + CSV + SQLite + persisted agent run allocations/unallocated totals.
- `GET /api/campaigns/:campaign_id?dataset_id=...&run_id=...` — Full campaign detail (brief markdown/parsed fields, associated cases, agent decisions, evidence refs, delivery/outcome metrics, creative recommendations, comparisons, limitations).
- `GET /api/analytics?dataset_id=...&run_id=...` — Run-based & source-based analytics (total processed/completed/failed cases, allocated vs unallocated budget, platform breakdown from `case_scopes` + `delivery_report`, dated `delivery_date` time-series, evaluation status, data completeness).
- `GET /api/creatives?dataset_id=...&run_id=...` — Local creative inventory from `ads.sqlite` + `media/` + `video_segment_metrics.sqlite` + provider inspection status + agent `creative_recommendations_json`.
- `GET /api/experiments?dataset_id=...&run_id=...` — Actual `ab_tests.sqlite` comparisons + agent `comparisons_json`.
- `GET /api/recommendations?run_id=...` — Aggregated from persisted `agent_run_cases` (`creative_recommendations_json`, `allocations_json`, `comparisons_json`, `evidence_refs_json`, `rationale`).
- `GET /api/reports?dataset_id=...&run_id=...&eval_id=...` — Real run & evaluation summary report data.

## 4. Campaign ID & Case Mapping Strategy
- **Briefs -> Campaign ID:** Parse `**Campaign ID** \`(campaign_\d+)\`` and `# <Title>` from `campaign_briefs/*.md`.
- **Cases -> Campaign ID:** Directly from `marketing_requests.csv` (`req.campaign_id`).
- **Deliveries -> Campaign:** `delivery_report.ad_id -> ads.ad_id -> ads.campaign_id` AND `delivery_report.scope_id -> case_scopes.scope_id -> case_scopes.case_id -> request.campaign_id`.

## 5. Pages Requiring Live Integration (`demoData.js` Removal)
All 9 operational pages currently importing `demoData.js`:
1. `OverviewPage.jsx`
2. `CampaignsPage.jsx`
3. `CampaignDetailPage.jsx`
4. `AnalyticsPage.jsx`
5. `CreativeIntelligencePage.jsx`
6. `ExperimentsPage.jsx`
7. `BudgetOptimizerPage.jsx`
8. `RecommendationsPage.jsx`
9. `ReportsPage.jsx`
*(Note: `IntegrationsPage.jsx` will continue to honestly display ad-platform OAuth connectors as `Not connected` while showing live local SQLite/media/VLM source status.)*

## 6. Proposed Shared Frontend Data Layer
- `frontend/src/context/DataContext.jsx`: Holds `datasets`, `selectedDatasetId`, `agentRuns`, `selectedRunId`, `evalRuns`, `selectedEvalId`, and `refreshAll()` so Agent/Evaluation/Datasets actions immediately refresh Overview, Campaigns, Analytics, Budget, Recommendations, Reports, Creatives, and Experiments.
- `frontend/src/services/campaignDataService.js`: Typed/clean Axios wrappers for `/campaigns`, `/campaigns/:id`, `/analytics`, `/creatives`, `/experiments`, `/recommendations`, `/reports` with AbortController support to prevent stale async overwrites.
