# Task 02: Component Spec Schema & Policy

## Goal
Establish `/spec/schema.json` to strictly validate all component specifications, establish `/spec/POLICY.md`, and author pilot specs (`Button.json`, `Input.json`, `Badge.json`).

## Inputs
- Master Plan Section 3
- Addendum Section B2 (Source of truth policy)
- Addendum Section C (Content & layout edge cases)

## Steps
1. Create `/spec/schema.json` with JSON Schema validating:
   - `component`: string
   - `anatomy`: array of strings
   - `props`: dictionary of type (`enum`, `boolean`, `slot`), values, default, optional
   - `states`: dictionary of state names with matching `css` selectors (`:hover:not(:disabled)`, `:focus-visible`, etc.)
   - `layout`: Auto Layout settings (direction, gap, padding, sizing mode, min/max, height)
   - `styles`: variant-to-state token maps (bg, text, border, radius, typography, ring)
   - `edgeCases`: dictionary of edge cases (longLabel, minWidth, noLabel, rtl, loading, emptyOrError)
   - `validCombinations`: rule string or exclusions
   - `a11y`: role, keyboard list, aria list
   - `behavior`: optional interaction rules
2. Create `/spec/POLICY.md`:
   - Enforce Spec-First source of truth.
3. Author `/spec/components/Button.json`.
4. Author `/spec/components/Input.json`.
5. Author `/spec/components/Badge.json`.
6. Create `scripts/validate-specs.ts` to validate all specs against `/spec/schema.json`.

## Files to Create/Update
- `/spec/schema.json`
- `/spec/POLICY.md`
- `/spec/components/Button.json`
- `/spec/components/Input.json`
- `/spec/components/Badge.json`
- `scripts/validate-specs.ts`

## Acceptance Checks
- `pnpm validate:specs` passes all component specs with 0 schema errors.

