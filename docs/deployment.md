# Deployment

## Local preview

```sh
pnpm install
pnpm dev
```

If port 3000 is already in use, run a production preview on another free port:

```sh
pnpm build
pnpm exec next start -p 3001
```

## Hosting support

The repository supports local development and a standard Next.js production build. It does not currently include a verified Cloudflare Workers adapter, D1 integration, database migrations, or deployment workflow. Deployments to other platforms have not been documented or verified. Treat platform-specific deployments as experimental until their runtime behavior and data handling have been reviewed.
