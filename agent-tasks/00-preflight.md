# Task 00: Preflight Checks & Environment Pinning

## Goal
Verify Figma credentials, token permissions, environment dependencies, and set up the `pnpm preflight` script and `.env.example`.

## Inputs
- Master Plan Section 1
- Addendum Section A (Phase 0)

## Steps
1. Create `.env.example` with required variables:
   - `FIGMA_TOKEN` (Figma personal access token or OAuth token)
   - `FIGMA_FILE_KEY` (Key of target published Figma library file)
   - `STORYBOOK_PORT` (Default: 6006)
   - `FIGMA_PLAN_TYPE` (e.g. enterprise/org/team)
2. Create `scripts/preflight.ts` runnable via `pnpm preflight` that verifies:
   - Environment variables present or warns if missing.
   - Node.js version >= 20.
   - pnpm version >= 9.
   - Figma REST API connectivity test if `FIGMA_TOKEN` is present.
   - Playwright installation status.
   - Storybook configuration availability.
3. Update root `package.json` with script `"preflight": "node --import tsx scripts/preflight.ts"`.

## Files to Create/Update
- `.env.example`
- `scripts/preflight.ts`
- `package.json`

## Acceptance Checks
- `pnpm preflight` runs and passes diagnostic checks cleanly.
- `.env.example` accurately reflects required credentials.

## Stop and Ask Conditions
- Figma API returns unauthorized or file key is completely inaccessible when provided.

