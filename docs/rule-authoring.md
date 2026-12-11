# Regulatory rule authoring

The federal Section 2108 metadata and thresholds are versioned in `regulatory/federal/s2108.bundle.json`, with source metadata and paragraph/page citations in `regulatory/federal/s2108.source.json`. The evaluator reads thresholds and dates from the bundle and returns explainable checks.

Market-specific rules are not yet authored. Before adding one, verify the controlling FERC order, tariff revision, manual, effective status, and applicable date range. Record the source version and hash, exact section/paragraph/page, excerpt, source status, and review note. Validate bundle IDs, references, and date coherence. Do not mark a rule PASS until every required input is represented and cited.

`pnpm rules:validate` validates the current market and federal records. `pnpm sources:check` re-fetches the allowlisted enrolled-bill PDF and checks its recorded hash; a changed source intentionally fails until a reviewer updates the source version.
