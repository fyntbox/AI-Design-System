# Task 07: Verification Loop & CLI

## Goal
Build `/verify` CLI (`pnpm verify <Component>`) supporting structural diff via Figma REST API vs. Playwright computed styles ($\pm 0.5\text{px}$) and visual diff via Figma image exports vs. Playwright screenshots using `pixelmatch` (<0.5% threshold), generating comprehensive reports.

## Inputs
- Master Plan Section 8
- Addendum Section B (Drift detection)
- Addendum Section F (Accessibility gates)

## Steps
1. Create `/verify/structural-diff.ts`:
   - Queries `/v1/files/:key/nodes?ids=...` for Figma dimensions, padding, gap, radius, stroke, typography.
   - Launches Playwright to inspect Storybook story iframe on elements with matching `data-part`.
   - Computes diff table with +/-0.5px tolerance.
2. Create `/verify/visual-diff.ts`:
   - Fetches Figma component variant PNG from images API.
   - Captures Storybook component screenshot with animations disabled and fonts loaded.
   - Runs `pixelmatch` comparison (threshold: <0.5% diff).
3. Create `/verify/cli.ts`:
   - Entry point for `pnpm verify <Component>`.
   - Runs structural and visual diffs, produces `/verify/reports/<Component>.md` and JSON.
   - Supports 5-round auto-repair loop.
4. Implement nightly drift detection script (`scripts/drift-check.ts`) outputting `/verify/reports/drift-<date>.json`.

## Files to Create/Update
- `/verify/cli.ts`
- `/verify/structural-diff.ts`
- `/verify/visual-diff.ts`
- `/verify/reporter.ts`
- `scripts/drift-check.ts`

## Acceptance Checks
- `pnpm verify <Component>` executes cleanly and generates detailed markdown report.

