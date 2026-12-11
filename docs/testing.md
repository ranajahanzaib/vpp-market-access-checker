# Testing

Run local checks:

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm rules:validate
pnpm sources:check
pnpm build
```

Current automated tests cover Section 2108 capacity boundaries, response limit, facility count/capacity, explicit unknowns, demand-reduction-only delivery absence, and the June 3, 2028 statutory effective boundary. A fast-check property verifies deterministic results across varied fleet sizes. `rules:validate` checks market IDs, snapshot dates, Section 2108 source/bundle relationships, rule IDs, citation references, and threshold coherence. `sources:check` performs a bounded HTTPS fetch from allowlisted `www.govinfo.gov` and checks the reviewed PDF SHA-256.

These checks do not establish current tariff correctness, source interpretation review, WCAG conformance, hosted Worker behavior, D1 integration, or live market enrollment.
