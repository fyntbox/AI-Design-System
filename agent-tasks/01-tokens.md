# Task 01: Tokens Architecture & Compilation

## Goal
Build `/tokens/` DTCG format files (`primitive.json`, `semantic.json`, `component.json`), Style Dictionary pipeline producing CSS variables and TypeScript maps, token contrast verification, and Figma variable sync.

## Inputs
- Master Plan Section 2
- Addendum Section D (Motion & Interaction Tokens)
- Addendum Section F1 (Contrast Checks)

## Steps
1. Create `/tokens/primitive.json`:
   - Colors: neutral scales, brand primary/secondary scales, functional status (success, warning, error, info).
   - Space: 4px grid baseline (`0`, `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `40px`, `48px`, `64px`).
   - Radius: `none`, `xs` (2px), `sm` (4px), `md` (6px), `lg` (8px), `xl` (12px), `full` (9999px).
   - Typography: font family Inter, size/line-height/weight pairs.
   - Elevation/Shadow: sm, md, lg.
2. Create `/tokens/semantic.json`:
   - Surface, text, border, and action roles.
   - Dedicated state tokens: hover, active, focus ring (color, width, offset), disabled (bg, text, border), readOnly.
   - Motion tokens: `motion.duration.fast`, `motion.duration.base`, `motion.easing.standard`, reduced motion.
3. Create `/tokens/component.json`:
   - Component aliases (button.primary.bg, input.border, etc.).
4. Set up `/packages/tokens` with Style Dictionary configuration:
   - Output `tokens.css` with CSS custom properties (`--color-action-primary`).
   - Output `tokens.ts` with strongly typed TypeScript definitions.
5. Create `scripts/check-token-contrast.ts`:
   - Asserts WCAG AA (>= 4.5:1 text, >= 3:1 UI components/focus) across all text/background and border/background token pairs.
6. Create `scripts/sync-figma-variables.ts`:
   - Syncs primitive and semantic tokens to Figma Variable Collections.
7. Create `scripts/lint-tokens.ts`:
   - Greps code for raw hex (`#`), `rgb(`, and `px` literals in component files outside tokens, failing if found.

## Files to Create/Update
- `/tokens/primitive.json`
- `/tokens/semantic.json`
- `/tokens/component.json`
- `/packages/tokens/`
- `scripts/check-token-contrast.ts`
- `scripts/sync-figma-variables.ts`
- `scripts/lint-tokens.ts`

## Acceptance Checks
- Style Dictionary builds cleanly producing `tokens.css` and `tokens.ts`.
- Contrast checker passes all pairs for WCAG AA.
- `pnpm lint:tokens` passes with zero violations.

