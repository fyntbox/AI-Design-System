# Task 11: Rollout Batches for Remaining Components

## Goal
Follow the exact same spec-first generation, Code Connect mapping, and verification loop for the remaining components in strict sequential order.

## Inputs
- Master Plan Section 9 (Component order and necessary states)
- Master Plan Section 10 (Per-component workflow)

## Batches

### Batch 1: Interactive Controls
1. **Link**: variant, size, icon; states: default, hover, active, focus, visited, disabled.
2. **Textarea**: size, error, resize; states: default, hover, focus, disabled, readOnly, error.
3. **SearchInput**: size, clearable; states: default, hover, focus, filled, disabled; behavior: clear on Escape, debounce.

### Batch 2: Selection & Media
4. **Select**: size, error, leadingIcon; states: default, hover, focus, open, disabled, error; behavior: listbox pattern, arrow keys, Escape.
5. **Avatar**: size, type (image, initials, icon); fallback states.
6. **Spinner**: size, variant; continuous motion tokens, reduced motion fallback.

### Batch 3: Navigation, Feedback & Containers
7. **Tabs**: orientation, size; states: default, hover, active/selected, focus, disabled; behavior: roving tabindex, arrow navigation.
8. **Alert**: variant (info, success, warning, error), dismissible.
9. **Toast**: variant, dismissible; behavior: live region, timeout, pause on hover.
10. **ChartContainer**: title, legend; states: loading, empty, error.

## Workflow per Component
1. Write `/spec/components/<Name>.json`.
2. Validate spec against schema.
3. Generate Figma component set and emit manifest.
4. Generate React code, stories, and tests.
5. Generate Code Connect mapping.
6. Run `pnpm verify <Name>` until green.
7. Append to `/verify/CHANGELOG-agent.md`.

