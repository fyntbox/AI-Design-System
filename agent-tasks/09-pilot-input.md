# Task 09: Pilot Component 2 — Input

## Goal
Execute the complete end-to-end pipeline for the Input component until verification passes.

## Inputs
- Master Plan Section 9 (Input specification)
- Addendum Section C, D, E, F

## Steps
1. Review `/spec/components/Input.json` (sizes: sm, md, lg; states: default, hover, focus, disabled, readOnly, error; props: leadingIcon, trailingIcon, error; edge cases: minWidth, rtl, emptyOrError).
2. Validate spec against `/spec/schema.json`.
3. Verify required tokens exist in `/tokens/`.
4. Run Figma generator for Input and emit `/verify/figma-manifest/Input.json`.
5. Run code generator for Input in `/packages/ui/Input/`.
6. Run unit tests and lint for Input.
7. Create `/figma-connect/Input.figma.tsx` Code Connect mapping.
8. Execute `pnpm verify Input` (structural + visual diff + accessibility).
9. Resolve any mismatches (max 5 rounds) until pass.

## Acceptance Checks
- `pnpm verify Input` produces passing report in `/verify/reports/Input.md`.

