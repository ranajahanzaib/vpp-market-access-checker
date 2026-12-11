# Architecture

The application uses Next.js App Router, a standalone TypeScript rules package, and a separate regulatory-data package. `lib/regulatory.ts` re-exports the regulatory data for application imports. The pure assessment functions validate input with Zod and do not depend on Next.js, Workers, or a database.

The dashboard is a client-side portfolio workspace with an illustrative market map and timeline. The map is explicitly labeled illustrative and is not a jurisdiction boundary dataset. `/api/v1/markets` serves the market summary records.

The app, rules engine, and regulatory data use pnpm workspaces. Cloudflare Workers deployment and D1 integration are not currently supported by this repository. See [deployment](deployment.md) for the supported local setup.
