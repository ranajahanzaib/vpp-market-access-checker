# GridAccess

Evidence-oriented market access intelligence for distributed energy resources (DERs) and virtual power plants (VPPs). GridAccess organizes FERC Order 2222 implementation milestones and provides a deterministic, fail-closed assessment engine that surfaces missing tariff or statutory evidence explicitly rather than assuming eligibility.

![GridAccess Market Access Overview](docs/screenshots/overview.png)

## Problem & approach

Distributed energy resource aggregators face fragmented, shifting wholesale market rules across U.S. ISOs/RTOs alongside new federal statutory criteria. GridAccess separates **what is verified** from **what remains unreviewed**:

- **Fail-closed wholesale market assessment**: Evaluates declared fleet parameters against versioned rules and emits explicit `UNKNOWN` outcomes whenever reviewed tariff pathways, telemetry, or utility coordination evidence are absent.
- **Standalone FPA §2108 statutory evaluator**: Evaluates individual behind-the-meter facility inventories, aggregation-level metering/telemetry, statutory effective dates (`2028-06-03`), and retail double-compensation / annual reporting flags separately from tariff enrollment.
- **Six-market Order 2222 directory**: Tracks CAISO, ISO-NE, NYISO, PJM, MISO, and SPP historical implementation milestones (August 2024 FERC snapshot with June 2026 FERC implementation context).

See [docs/product-scope.md](docs/product-scope.md), [docs/limitations.md](docs/limitations.md), and [docs/methodology.md](docs/methodology.md) for full scope and evidence boundaries.

## Interface & feature gallery

### Assessment trace & statutory layer

Clicking any fleet row or market card opens the deterministic rule trace, product-level status grid, and the FPA §2108 statutory screen with source citations.

![Assessment Trace and Section 2108 Screen](docs/screenshots/assessment-trace.png)

### Fleet builder & Section 2108 evaluator (`/fleets/new`)

Add individual behind-the-meter facility records, run the deterministic Section 2108 screen, save locally in the browser, or export a JSON report.

![Fleet Builder with Section 2108 PASS Result](docs/screenshots/fleet-builder.png)

<details>
<summary>Additional views: Market directory &amp; Methodology</summary>

#### Six organized markets directory

Filterable directory of FERC-jurisdictional organized markets with docket references and snapshot dates.

![Six Organized Markets Directory](docs/screenshots/market-directory.png)

#### Methodology & evidence handling (`/methodology`)

Documents temporal precision, capacity accounting, decision traces, and source links.

![Methodology and Limitations Page](docs/screenshots/methodology.png)

</details>

## Local development

Requires Node.js 20.9 or newer and `pnpm`.

```sh
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). To serve a production build on port 3001:

```sh
pnpm build
pnpm exec next start -p 3001
```

## CLI & API usage

Run deterministic assessments directly from the command line using the synthetic fixtures in `fixtures/fleets/` (for demonstration only; not verified facility evidence):

```sh
pnpm assess -- --fleet fixtures/fleets/residential-battery.json --market caiso --as-of 2026-12-09
```

Example output:

```text
Residential storage fleet · caiso · 2026-12-09
Verdict: INSUFFICIENT_INFORMATION; declared nameplate 200,000 W.
- UNKNOWN: Market geography confirmed — State, utility territory, node, and aggregation zone have not been supplied or verified.
- UNKNOWN: Export and demand-reduction capability — Export is declared, but not tied to reviewed tariff evidence.
- UNKNOWN: Telemetry qualification — Metering and telemetry evidence is incomplete.
- UNKNOWN: Distribution utility coordination — Specific distribution utility review and approval evidence is required.
- UNKNOWN: Participation model and product rules — No reviewed, current tariff rule bundle is available for this market pathway.
Products:
- UNKNOWN: Energy
- UNKNOWN: Capacity
- UNKNOWN: Regulation
- UNKNOWN: Spinning reserve
- UNKNOWN: Non-spinning reserve
```

Evaluate an explicit FPA §2108 facility inventory:

```sh
pnpm assess -- --statutory fixtures/fleets/section-2108-example.json
```

Example output:

```text
Public Law 119-155, §2108 · 2026-12-09
Aggregation criteria: PASS; 2 confirmed facilities; 100,000 W.
Statutory protections: NOT_YET_EFFECTIVE (effective 2028-06-03).
- PASS: At least two qualifying facilities with combined rated capacity ≥100 kW — 2 facility records are confirmed qualifying, totaling 100000 W. Facility inventory is marked complete.
- PASS: Aggregation-level metering and telemetry sufficient for dispatch and settlement — Aggregation-level capability is declared sufficient; confirm against implementation guidance.
- UNKNOWN: Statutory wholesale market access protections in effect — The statutory protection effective date is 2028-06-03; this is not a present operational enrollment right.
- NOT_APPLICABLE: Retail participation and double-compensation protocol — No state-jurisdictional retail program is declared.
- UNKNOWN: Annual public report obligation — Participation is declared; the statutory annual report is due by March 30 and report completion is not tracked here.
```

REST API endpoints (documented in [docs/api.md](docs/api.md) and [docs/openapi.yaml](docs/openapi.yaml)):

- `GET /api/v1/health` — process health and coverage marker
- `GET /api/v1/markets` — dated market schedule summary records
- `POST /api/v1/assessments/evaluate` — conservative wholesale market assessment
- `POST /api/v1/statutory/evaluate` — FPA §2108 statutory facility/aggregation screen

## Verification & testing

```sh
pnpm typecheck
pnpm lint
pnpm build
pnpm rules:validate
pnpm sources:check
pnpm test
```

(`pnpm sources:check` verifies the `www.govinfo.gov` source hash over HTTPS and requires outbound network access.)

## Architecture and evidence

- [Architecture](docs/architecture.md)
- [Rule engine](docs/rules-engine.md)
- [Regulatory sources](docs/regulatory-sources.md)
- [Limitations](docs/limitations.md)
- [Product scope](docs/product-scope.md)
- [API](docs/api.md)

## Coverage

The market directory includes CAISO, ISO-NE, NYISO, PJM, MISO, and SPP historical timeline summaries. It does not contain reviewed product eligibility, registration, or complete tariff pathways. Section 2108 evaluation is limited to the enacted statutory facility and aggregation criteria represented in the cited source bundle; it does not infer facts or confirm state-program enrollment. ERCOT is not presented as an Order 2222 implementation region.

## Deployment

The supported setup is local Next.js development and production build. Cloudflare Workers, D1 storage, source monitoring, and hosted deployment are not configured. GridAccess is an evidence-oriented prototype, not legal advice or a complete market enrollment determination.

## License & Custom Work

[![Hire me](https://img.shields.io/badge/Open%20to%20work-work%40withrana.com-brightgreen)](mailto:work@withrana.com) [![LinkedIn](https://img.shields.io/badge/LinkedIn-workwithrana-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/workwithrana)
[![Upwork](https://img.shields.io/badge/Upwork-Hire%20Me-14A800?style=flat&logo=upwork&logoColor=white)](https://www.upwork.com/freelancers/~01bbcf6edb91a8df5f)
[![Contra](https://img.shields.io/badge/Contra-Hire%20Me-000000?style=flat)](https://contra.com/ranajahanzaib/)

**License:** MIT, see [LICENSE](LICENSE). Free for personal, academic, and commercial use.

**Author:** Rana Jahanzaib

**Need this built for your stack?** Email me what you're working on: work@withrana.com
