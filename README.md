# Equipment Monitor: the same app in Angular and in Next.js

[![CI](https://github.com/eduard-paul-danila/equipment-monitor/actions/workflows/ci.yml/badge.svg)](https://github.com/eduard-paul-danila/equipment-monitor/actions/workflows/ci.yml)

A small practice app built twice on top of one NestJS API, to compare **Angular** and **React / Next.js**
on the same features: a list of production equipment with search, a detail page with **live temperature
readings over Server-Sent Events**, status changes, and a form to add equipment with server-side validation.
In-memory data, no database.

**Live demo:** [Angular version](https://equipment-angular.eduarddanila.dev) · [Next.js version](https://equipment-next.eduarddanila.dev).
Both use the same API, so a status changed in one shows up in the other after a reload. Added equipment
is capped at 30 items and removed after an hour.

| Folder | Stack |
| --- | --- |
| `api/` | NestJS 12 (Express), class-validator, RxJS, Vitest + Supertest |
| `web/` | Angular 22: standalone, zoneless, signals, `httpResource`, typed Reactive Forms, Vitest |
| `next/` | Next.js 16 (App Router), React 19: Server Components, Server Actions, Client Component with SSE |

## Run

```powershell
cd api; pnpm build; pnpm start:prod      # http://localhost:3100/api
cd web; pnpm start --port 4300           # http://localhost:4300 (proxies /api to 3100)
cd next; cp .env.example .env.local; pnpm dev --port 3200   # http://localhost:3200 (Next.js version)
```

Tests: `pnpm test` in `api` and `web`, `pnpm test:e2e` in `api`.

## Deploy

The demo runs with Docker Compose on a small VPS. `compose.yml` publishes no ports: a Caddy reverse proxy on the
external `web` network handles HTTPS and forwards to `equipment-angular:8080` and `equipment-next:3000`.
The API is only on an internal network, reached through the two front ends.

```bash
docker network create web        # once, shared with the reverse proxy
docker compose up -d --build
```

## Angular vs Next.js, feature by feature

| Feature | Angular (`web/`) | Next.js (`next/`) |
| --- | --- | --- |
| Rendering | Client-side SPA; lazy routes with `loadComponent` | Server Components: SSG home, SSR list and detail; only interactive parts ship JS |
| Loading data | `httpResource` signal that refetches when `id()` changes | `async` Server Component calling a `server-only` API module |
| Search | RxJS `debounceTime` + `switchMap` cancelling stale requests | Plain `<form>` GET: the search term lives in the URL (`searchParams`) |
| Live readings (SSE) | `EventSource` wrapped in an Observable, `scan` for the window, `toSignal` cleans up | `EventSource` in `useEffect`, closed in the cleanup; derived values computed during render |
| Derived state | `computed()` signals | Plain calculations in the render function |
| Create form | Typed Reactive Form, API call from the browser with an HTTP interceptor adding the key | Server Action + `useActionState`: works without JS, the API key never reaches the browser |
| Server validation errors | Read from `HttpErrorResponse` | Returned as action state |
| Not found / errors | `httpResource` error state | `notFound()` + `not-found.tsx`, `error.tsx` boundary |
| Talking to the API | Dev-server proxy (`proxy.conf.json`) | `rewrites` in `next.config.ts` |

**Take-away:** Angular gives one opinionated toolbox (DI, RxJS, signals, forms) for a rich client;
Next.js moves most of the work to the server and keeps the client small, which changes where
secrets, validation and data fetching live.

## What to look at (and talk about)

### NestJS (`api/src`)

| Concept | Where |
| --- | --- |
| Module, controller, providers, constructor DI | `equipment/equipment.module.ts`, `equipment.controller.ts` |
| Global `ValidationPipe` (whitelist, forbidNonWhitelisted, transform) + class-validator DTOs | `setup.ts`, `equipment/dto/*` |
| Built-in param pipe | `ParseUUIDPipe` on `:id` (400 for a bad id, 404 from the service for an unknown one) |
| Guard on write routes, constant-time key check | `common/api-key.guard.ts` |
| Interceptor wrapping the handler Observable | `common/timing.interceptor.ts` |
| Server-Sent Events from an RxJS stream | `@Sse(':id/readings')` + `readings.service.ts` |
| Same app setup in prod and e2e tests | `configureApp()` in `setup.ts`, used by `main.ts` and `test/equipment.e2e-spec.ts` |

Request order: middleware → guard → interceptor (before) → pipes → handler → interceptor (after) → exception filter.

### Angular (`web/src/app`)

| Concept | Where |
| --- | --- |
| Standalone components, no NgModules, zoneless (no zone.js), OnPush | every component, `app.config.ts` |
| Lazy routes with `loadComponent` | `app.routes.ts` |
| Route param as a signal input (`withComponentInputBinding` + `input.required`) | `equipment-detail.ts` |
| `httpResource` (signal-based GET, refetches when `id()` changes, `.reload()`) | `equipment-detail.ts` |
| RxJS: `debounceTime` + `distinctUntilChanged` + `switchMap` (cancels stale requests) | `equipment-list.ts` |
| Bridge RxJS ↔ signals: `toSignal`, `toObservable`; `computed` for derived state | `equipment-list.ts`, `equipment-detail.ts` |
| EventSource wrapped in an Observable, teardown closes the connection | `equipment-api.ts` → `readings()` |
| `scan` to keep a sliding window of the last 20 readings | `equipment-detail.ts` |
| Typed Reactive Forms (`NonNullableFormBuilder`), server validation errors shown | `equipment-form.ts` |
| Functional HTTP interceptor | `core/api-key.interceptor.ts` |
| New control flow `@if / @for (track) / @switch / @empty / @let` | templates |
| Component tests with `HttpTestingController` (Vitest) | `equipment-form.spec.ts` |

### Next.js (`next/src`)

See [`next/README.md`](next/README.md) for the concept-by-file table.

### Things deliberately left simple (good "what would you change?" answers)

- **Shared types:** `equipment.model.ts` is duplicated; in an Nx monorepo it would be one library.
- **Auth:** an API key stands in for JWT + a refresh flow.
- **Storage:** a `Map` instead of TypeORM + migrations; the service boundary means the controller would not change.
- **Live data:** each SSE client gets its own simulated `interval`. Real sensors would come
  from MQTT/Kafka into one shared stream (`share()` / a Subject) that clients subscribe to.
  For many clients behind several API instances you need a broker (Redis pub/sub) between them.
- **SSE vs WebSocket:** SSE is one-way and runs over plain HTTP (auto-reconnect, works through proxies).
  WebSocket when the client also sends a stream. Over HTTP/1.1 browsers allow ~6 connections per
  host, so many open SSE tabs need HTTP/2.
- **Signal Forms** (`@angular/forms/signals`, stable in 22) could replace the Reactive Form;
  Reactive Forms are kept because most existing codebases use them.
