# Component Specification Policy (Spec-First)

## 1. Single Source of Truth
- The canonical specification file at `/spec/components/<Component>.json` is the sole source of truth for every component.
- All code (`/packages/ui/src/<component>/`), Figma components, Code Connect mappings (`/figma-connect/<Component>.figma.tsx`), and stories are downstream projections of this specification.
- Changes to component structure, variants, props, states, or layout **must** begin in `/spec/components/<Component>.json`.

## 2. Zero Invention Rule
- Coding agents and developers **must never** invent props, variants, sizes, states, or anatomy parts that are not explicitly defined in the component's specification.
- If a new variant or prop is needed, the spec must be updated and validated first.

## 3. Strict Parity Across Artifacts
Every component must maintain 100% naming parity:
1. **Anatomy Parts**: The `anatomy` list in spec must match `data-part="..."` attributes in React DOM and layer names in Figma Auto Layout frames.
2. **Prop Names & Enums**: The `props` keys and values in spec must match TypeScript prop types, Figma component variant properties, and Code Connect `figma.properties` mappings.
3. **States**: Interaction states defined in spec (`default`, `hover`, `active`, `focus-visible`, `disabled`, `loading`) must exist in CSS pseudo-selectors, Storybook pseudo-states, and Figma variant states.

## 4. Token Exclusivity
- No raw color hex codes (`#...`), `rgb()`, or inline pixel dimension literals may exist in component implementations.
- All styles must reference design tokens compiled in `@org/tokens` (`var(--...)`).

## 5. Verification Gate
No component is marked complete or published without:
1. Schema validation: `pnpm validate:specs` passes with 0 errors.
2. Structural diff: computed DOM dimensions and Figma node dimensions match within $\pm 0.5\text{px}$.
3. Visual diff: pixelmatch diff is $< 0.5\%$.
4. WCAG AA compliance: accessible name present, touch target $\ge 44\text{px}$, keyboard operable.

