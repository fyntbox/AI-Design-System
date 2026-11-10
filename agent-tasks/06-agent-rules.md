# Task 06: Agent Rules File

## Goal
Establish authoritative `AGENTS.md` at repo root enforcing the design system rules, prohibitions, MCP usage guidelines, and verification workflows for any IDE coding agent.

## Inputs
- Master Plan Section 7

## Steps
1. Create or update root `AGENTS.md` containing:
   - Mandatory reuse of `@org/ui` components (never create custom buttons, inputs, etc.).
   - Prohibition of raw hex colors, pixel values, or unmapped font properties.
   - MCP and Code Connect query requirements.
   - Requirement to edit `/spec/components/*.json` first before modifying code or Figma.
   - Requirement to execute `pnpm verify <Component>` before finishing any component task.

## Files to Create/Update
- `/AGENTS.md`

## Acceptance Checks
- `AGENTS.md` exists at repository root with all prime directives clearly specified.

