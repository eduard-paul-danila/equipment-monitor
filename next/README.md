# Equipment Monitor: Next.js version

The React / Next.js (App Router) version of the app. It uses the NestJS API from `../api` (port 3100).

```bash
pnpm install
cp .env.example .env.local
pnpm dev --port 3200     # http://localhost:3200
```

| Concept | Where |
| --- | --- |
| Static page (SSG) vs per-request rendering (SSR) | `app/page.tsx`, `app/equipment/page.tsx` |
| Server Components fetching data, `server-only` API module | `app/equipment/**/page.tsx`, `lib/api.ts` |
| `loading.tsx` (streamed Suspense fallback), `error.tsx`, `not-found.tsx` + `notFound()` | `app/equipment/` |
| `generateMetadata` sharing the page's request (fetch deduplication) | `app/equipment/[id]/page.tsx` |
| Server Actions + `useActionState`: form works without JS, API key stays on the server, server validation errors shown | `app/equipment/actions.ts`, `components/equipment-form.tsx` |
| `useTransition` for status changes, `revalidatePath` afterwards | `components/status-buttons.tsx` |
| Client Component with SSE: `EventSource` in `useEffect`, closed in the cleanup | `components/live-readings.tsx` |
| Rewrites so the browser reaches the API through the Next origin (no CORS) | `next.config.ts` |
