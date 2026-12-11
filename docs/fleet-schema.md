# Fleet data and Section 2108 inputs

The current market assessment API accepts one fleet count and rated-power pair, with export, telemetry, and utility approval flags. It uses these only for declared nameplate and conservative unknown traces; it does not resolve a market-specific tariff rule.

The Section 2108 evaluator uses individual facility records because the statute applies 5 kW–5 MW capacity limits per qualifying facility and requires two or more facilities for an aggregation. Each record accepts:

- A non-identifying facility reference.
- Rated capacity in integer watts.
- Behind-retail-meter status.
- Ability to deliver electricity within 15 minutes.
- Dispatchable and adjustable output status.
- Sufficient metering and telemetry for dispatch and grid-flow accounting.
- Ability to deliver electricity (so load-reduction-only capability is not presumed to qualify).

Aggregation input separately declares inventory completeness, aggregation-level metering/telemetry, state retail participation, wholesale participation, and assessment date. Blank/unknown evidence remains UNKNOWN. The local fleet builder saves only to browser localStorage and does not request customer-identifying information.
