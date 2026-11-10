# AGENTS.md — Design System Context & Compliance Instructions

> Authoritative Agent Instructions for Design System OS (v1.0.0, Hash: `a2a078d725c99872`).
> Connected MCP Server: `design-system-os`

## 1. Prime Directives for Coding Agents

Before writing, modifying, or refactoring any UI component or view:
1. **Retrieve Canonical Spec:** Call MCP tool `get_design_system` or query `design-system://manifest`.
2. **Reuse Existing Components:** Check `design-system://components` before creating new elements.
3. **Never Hardcode Hex Colors:** Always use semantic tokens (e.g. `var(--color-action-primary)` or Tailwind class `bg-[var(--action-primary)]`). Raw hex values like `#2563eb` are strictly prohibited in components.
4. **Respect 4px Grid Spacing:** All margins, paddings, and gaps must strictly adhere to the 4px baseline scale (`4px`, `8px`, `12px`, `16px`, `24px`, etc.).
5. **Preserve 4-Way Padding:** Never replace asymmetric padding with uniform padding. Consult `get_component_dimensions` for exact top, right, bottom, and left values.
6. **Adhere to Touch Hit Areas:** Maintain at least **44px** interactive touch target envelopes for all interactive controls (buttons, inputs, selects, toggles) per WCAG 2.5.5.

## 2. Non-Negotiable Prohibitions (Never Do This)

- **NEVER** invent component variants or sizes not defined in the canonical specification.
- **NEVER** introduce ad-hoc spacing values (e.g. `padding: 13px`, `gap: 7px`).
- **NEVER** strip focus indicators (`outline: none`) without providing a visible focus ring.
- **NEVER** omit accessibility attributes: buttons must have accessible names, inputs must have connected labels.
- **NEVER** invent arbitrary component properties not present in the exported TypeScript interfaces.

## 3. When a Component is Missing

1. Check if an existing component in `design-system://components` can be composed or extended via variants.
2. If a new component is strictly necessary, construct it using standard semantic tokens and 4px spacing.
3. Do not modify established canonical component APIs without user approval.

## 4. MCP Tools Quick Reference

- `get_design_tokens`: Query color, typography, or spacing scales.
- `get_component`: Inspect component anatomy, props, and variants.
- `get_component_dimensions`: Inspect exact height, width, and 4-directional padding.
- `get_component_spacing`: Inspect icon dimensions and icon-to-label separation gaps.
- `validate_design_system_compliance`: Audit code for token violations before concluding task.

## 5. Spec-Driven Workflow & Verification

1. **Spec First**: Every component's single source of truth is `/spec/components/<Component>.json`. Never alter React code or Figma designs without checking/updating the spec first.
2. **Compile Tokens & Specs**: Use `pnpm tokens:build` and `pnpm validate:specs` to ensure zero drift.
3. **Run Verification Suite**: Always run `pnpm verify <Component>` before concluding any component task. Ensure structural diff ($\pm 0.5\text{px}$) and visual diff ($<0.5\%$) pass.
4. **Token Exclusivity**: Run `pnpm lint:tokens` to enforce that zero raw hex or RGB values exist in components.

