# Task 08: Pilot Component 1 — Button

## Goal
Execute the complete end-to-end pipeline for the Button component until verification passes.

## Inputs
- Master Plan Section 9 (Button specification)
- Addendum Section C, D, E, F

## Steps
1. Review `/spec/components/Button.json` (variants: primary, secondary, ghost; sizes: sm, md, lg; states: default, hover, active, focus, disabled; props: leadingIcon, trailingIcon, loading; edge cases: longLabel, loading, noLabel, rtl).
2. Validate spec against `/spec/schema.json`.
3. Verify required tokens exist in `/tokens/`.
4. Run Figma generator for Button and emit `/verify/figma-manifest/Button.json`.
5. Run code generator for Button in `/packages/ui/Button/`.
6. Run unit tests and lint for Button.
7. Create `/figma-connect/Button.figma.tsx` Code Connect mapping.
8. Execute `pnpm verify Button` (structural + visual diff + accessibility).
9. Resolve any mismatches (max 5 rounds) until pass.

## Acceptance Checks
- `pnpm verify Button` produces passing report in `/verify/reports/Button.md`.

