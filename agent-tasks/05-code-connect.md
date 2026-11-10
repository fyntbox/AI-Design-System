# Task 05: Figma Code Connect & MCP Integration

## Goal
Create `<Component>.figma.tsx` Code Connect mappings in `/figma-connect/` and verify that selecting an instance in Figma Dev Mode or via Figma MCP returns the real `@org/ui` component and props.

## Inputs
- Master Plan Section 6

## Steps
1. Create `/figma-connect/<Component>.figma.tsx`:
   - Map variant and size enums via `figma.enum()`.
   - Map booleans (`disabled`) via `figma.boolean()`.
   - Map icon slots via `figma.boolean()` + `figma.instance()`.
   - Map text layers via `figma.textContent('label')`.
   - Connect to real React component from `/packages/ui`.
2. Configure Code Connect CLI:
   - Provide `figma-connect.config.json` or CLI scripts.
3. Test MCP integration:
   - Verify that when an IDE agent queries `get_design_context` or inspects the component in Figma, Code Connect returns `<Component ...>` code snippets instead of raw markup.

## Files to Create/Update
- `/figma-connect/`
- `figma-connect.config.json`

## Acceptance Checks
- Code Connect files pass syntax validation.
- Figma Dev Mode snippets show real `@org/ui` imports.

