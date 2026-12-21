# Equipment Monitor: API

NestJS API shared by the Angular (`../web`) and Next.js (`../next`) apps. See the [root README](../README.md) for what each file demonstrates.

```bash
pnpm install
pnpm build && pnpm start:prod   # http://localhost:3100/api
pnpm test                       # unit tests (Vitest)
pnpm test:e2e                   # e2e tests (Vitest + Supertest)
```

Write routes need the `x-api-key` header (`API_KEY`, default `dev-key` for local use).
