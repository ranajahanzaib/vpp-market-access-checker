# Contributing

Contributions to GridAccess are welcome. For substantial changes, open an issue first to discuss the scope. For security vulnerabilities, follow [SECURITY.md](.github/SECURITY.md) instead of opening a public issue.

## Development setup

Requirements: Node.js 22 and pnpm 10.

```sh
git clone https://github.com/ranajahanzaib/vpp-market-access-checker.git
cd vpp-market-access-checker
pnpm install --frozen-lockfile
pnpm dev
```

## Before submitting a change

Run the checks relevant to the files you changed:

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm rules:validate
pnpm build
```

For changes to source metadata, also run `pnpm sources:check`. This command retrieves the allowlisted public source PDF and verifies its recorded hash.

Regulatory changes should cite the controlling source, version, effective date, and exact section or page. Keep unknown or unverified requirements explicit; do not infer eligibility from incomplete evidence. Do not include customer-identifying fleet information, credentials, API keys, or other secrets in commits, fixtures, issues, or logs.

Use a focused branch and commit message. Pull requests should explain the change, verification performed, and any known limitations.
