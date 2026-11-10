# Design System OS

AI-Native Design System platform — generate, manage, edit, synchronize and distribute complete production-ready design systems.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4 |
| Backend | Next.js Route Handlers, Prisma, Supabase (PostgreSQL) |
| Queue | Redis + BullMQ (background worker) |
| AI | OpenRouter (Kimi K2.6, DeepSeek V4.1 Flash, GLM 5.3 Flash) |
| Figma | Figma REST API + companion plugin |
| IDE agents | MCP Server (Streamable HTTP) |

## Getting Started

### 1. Clone and install

```bash
git clone <repo>
cd design-system-os
npm install
```

### 2. Environment

```bash
cp .env.example .env.local
# Fill in: OPENROUTER_API_KEY, DATABASE_URL, DIRECT_URL, SUPABASE_* keys
```

### 3. Database

```bash
# Push schema to Supabase (development)
npm run db:push

# Or run migrations
npm run db:migrate
```

### 4. Dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to the dashboard.

> **Auth note:** Authentication is not yet implemented. The app runs with a stubbed dev user (`DEV_USER_ID`). The `/login` page is a visual placeholder.

## Monorepo Structure

```
apps/
  web/           ← Next.js app (primary UI)
  mcp-server/    ← MCP HTTP server for IDE agent integrations
  worker/        ← Background AI job worker (BullMQ)
  figma-plugin/  ← Figma companion plugin

packages/
  design-core/         ← Canonical design system schema (Phase 2)
  design-tokens/       ← Token engine and resolvers (Phase 2)
  design-validators/   ← Contrast, naming, reference validators (Phase 2)
  ai-model-router/     ← Env-driven OpenRouter model selection (Phase 3)
  ai-engine/           ← OpenRouter client + orchestrator (Phase 3)
  ai-prompts/          ← Versioned prompt files (Phase 3)
  code-generator/      ← CSS/Tailwind/React/JSON exporters (Phase 7)
  figma-adapter/       ← Figma variable + component mapping (Phase 8)
  mcp-contracts/       ← Shared MCP tool + resource types (Phase 9)
  database/            ← Prisma client + all DB models
  ui/                  ← Shared Radix + Tailwind component library
  shared/              ← Utilities, errors, API response types
  config-typescript/   ← Shared TypeScript configs
  config-eslint/       ← Shared ESLint configs
```

## AI Models

| Role | Model | Env var |
|---|---|---|
| Design intelligence | `moonshotai/kimi-k2.6` | `AI_MODEL_DESIGN` |
| Component + code gen | `deepseek/deepseek-v4.1-flash` | `AI_MODEL_COMPONENTS` |
| Fast validation | `z-ai/glm-5.3-flash` | `AI_MODEL_FAST` |
| Fallback | `deepseek/deepseek-v4.1-flash` | `AI_MODEL_FALLBACK` |

Change models by updating env vars — no code changes required.

## MCP Integration

The MCP server at `apps/mcp-server` exposes the connected design system to AI coding agents:

- Cursor
- Claude Code
- Codex
- VS Code (MCP-compatible)
- Windsurf
- **Antigravity**

## Development Phases

See [Implementation Plan](./docs/implementation-plan.md) for the full phase breakdown.

| Phase | Status | Goal |
|---|---|---|
| 0 — Foundation | 🔄 In progress | Monorepo, DB, env, UI shell |
| 1 — UI | ⏳ Next | All screens with mock data |
| 2 — Design Engine | ⏳ | Canonical schema + token engine |
| 3 — AI Integration | ⏳ | OpenRouter connection |
| 4 — Foundations Gen | ⏳ | Color, type, spacing, themes |
| 5 — Component Studio | ⏳ | Component library |
| 6 — Motion Studio | ⏳ | Micro-interactions |
| 7 — Code Gen | ⏳ | CSS/Tailwind/React/JSON export |
| 8 — Figma | ⏳ | Native Figma library |
| 9 — MCP | ⏳ | IDE agent integration |
| 10 — Versioning | ⏳ | History and rollback |
| 11 — Production | ⏳ | Hardening and deployment |

## Important Rules

- **Never expose `OPENROUTER_API_KEY` via a `NEXT_PUBLIC_` variable.**
- **Never expose Supabase `SERVICE_ROLE_KEY` to the browser.**
- All AI-generated output must pass Zod validation before entering the canonical design model.
- Deterministic operations (contrast checks, spacing calculations) use TypeScript, not AI.

