# Task 04: Code Generator & Component Library

## Goal
Build the code generation pipeline that reads `/spec/components/<Name>.json` and outputs production React 19 components, CSS with CSS custom properties and logical properties, Storybook stories with pseudo-states, and unit tests in `/packages/ui`.

## Inputs
- Master Plan Section 5
- Addendum Section C (CSS logical properties for RTL)
- Addendum Section F (Accessibility gates)

## Steps
1. Create `scripts/generate-code-from-spec.ts` that for a given spec generates:
   - `<Component>.tsx`: React 19 component with `forwardRef`, native attributes pass-through, `data-part` attributes matching anatomy names, and `ReactNode` icon slots.
   - `<Component>.css`: Uses strictly `var(--token)` variables, states mapped via spec `css` selectors (`:hover:not(:disabled)`, `:focus-visible`, etc.), and CSS logical properties (`padding-inline`, `margin-inline-start`) for automatic RTL support.
   - `<Component>.stories.tsx`: Stories for every variant, size, forced pseudo-states (`storybook-addon-pseudo-states`), and edge cases (`longLabel`, `loading`, `rtl`).
   - `<Component>.test.tsx`: Unit tests verifying ARIA attributes, keyboard behavior, disabled states.
   - `index.ts`: Public export.
2. Ensure `/packages/ui` has Storybook configuration with `@storybook/addon-a11y` and `storybook-addon-pseudo-states`.
3. Verify zero-raw-value lint rule passes on generated code.

## Files to Create/Update
- `scripts/generate-code-from-spec.ts`
- `/packages/ui/`
- `.storybook/` config

## Acceptance Checks
- TypeScript compilation (`pnpm --filter @org/ui typecheck`) passes with 0 errors.
- Unit tests pass.
- Storybook builds cleanly and renders all stories.

