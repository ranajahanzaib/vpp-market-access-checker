# Rules engine

`packages/rules-engine/index.ts` exports a pure deterministic `assess` function. Input is schema validated; nameplate capacity is calculated as integer watts. Outcomes use PASS, FAIL, UNKNOWN, and NOT_APPLICABLE. The initial engine is deliberately conservative and has no market-specific pass rules, so its output is not a tariff eligibility opinion.

As reviewed rule bundles are added, use declarative typed conditions, valid date ranges, legal status, severity, remediation, and exact citations. Never turn unknown data into a pass, and keep market operational readiness separate from technical qualification and enrollment.
