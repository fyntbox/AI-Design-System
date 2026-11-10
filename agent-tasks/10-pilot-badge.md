# Task 10: Pilot Component 3 — Badge

## Goal
Execute the complete end-to-end pipeline for the Badge component until verification passes.

## Inputs
- Master Plan Section 9 (Badge specification)

## Steps
1. Review `/spec/components/Badge.json` (variants: neutral, success, warning, error, info; sizes: sm, md; states: none/variants only).
2. Validate spec against `/spec/schema.json`.
3. Verify required tokens exist in `/tokens/`.
4. Run Figma generator for Badge and emit `/verify/figma-manifest/Badge.json`.
5. Run code generator for Badge in `/packages/ui/Badge/`.
6. Run unit tests and lint for Badge.
7. Create `/figma-connect/Badge.figma.tsx` Code Connect mapping.
8. Execute `pnpm verify Badge` (structural + visual diff).
9. Resolve any mismatches (max 5 rounds) until pass.

## Acceptance Checks
- `pnpm verify Badge` produces passing report in `/verify/reports/Badge.md`.

