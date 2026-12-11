# API

## `GET /api/v1/markets`

Returns six market timeline summary records, the snapshot date, and current FERC implementation context. `evidenceStatus` remains `TIMELINE_SUMMARY_ONLY`; this is not a complete rule or registration API.

## `POST /api/v1/assessments/evaluate`

Accepts a fleet object validated by the same Zod schema used by the standalone engine, plus an ISO assessment date. Body size is limited to 32 KiB. It returns an assessment ID, assessment date, engine/bundle labels, conservative requirements, product-level UNKNOWN outcomes, and citations.

## `POST /api/v1/statutory/evaluate`

Accepts an explicit statutory-facility inventory, inventory completeness, aggregation metering/telemetry declaration, and participation flags. Body size is limited to 64 KiB. Devices are not assumed to equal facilities. It returns statutory qualification traces and milestones, separately from market access.

## `GET /api/v1/health`

Returns process health and the available coverage marker. It does not claim source synchronization or database readiness.

Errors use `{ "error": { "code", "message", "details"? } }`. Assessment results are no-store. A complete OpenAPI document is in `openapi.yaml`.
