# Task 03: Spec-Driven Figma Generator Plugin

## Goal
Build the Figma Plugin generator command in `/figma-plugin` that reads any `/spec/components/<Name>.json` and builds native Auto Layout component sets bound to Figma Variables, with idempotency and rollback snapshots.

## Inputs
- Master Plan Section 4
- Addendum Section E (Icons)
- Addendum Section G1, G2 (Idempotency, Resumability, Rollback)

## Steps
1. Set up `/figma-plugin/manifest.json` with `documentAccess: "dynamic-page"`, `networkAccess`, and editorType `["figma"]`.
2. Implement plugin generator in `/figma-plugin/src/code.ts`:
   - Command: `Generate component from spec`.
   - Reads spec anatomy, props, layout, styles, edgeCases.
   - Creates/updates Figma Component Set using `pluginData('specComponentId')` to guarantee idempotency.
   - Binds all properties to Figma Variables or Styles (zero raw values).
   - Enforces inside stroke matching `box-sizing: border-box`.
   - Enforces focus ring effects/outer strokes matching `focus.ring`.
   - Sets layer names to anatomy strings (`root`, `leadingIcon`, `label`, `trailingIcon`).
3. Implement snapshot and rollback mechanism:
   - Saves pre-generation state to `/verify/snapshots/<timestamp>/`.
   - Creates script `pnpm figma:rollback <timestamp>` to restore nodes.
4. Output `/verify/figma-manifest/<Component>.json` containing variant combinations mapped to Figma Node IDs.

## Files to Create/Update
- `/figma-plugin/manifest.json`
- `/figma-plugin/src/code.ts`
- `/figma-plugin/src/ui.html`
- `scripts/figma-rollback.ts`

## Acceptance Checks
- Running generator twice updates existing components in-place with zero duplicate frames.
- Node manifest is emitted with valid node IDs.

