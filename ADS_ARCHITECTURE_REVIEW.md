# Antigravity Design System (ADS) — Full Architecture Review, Gap Analysis & Strategic Roadmap

> **Authoritative Technical Evaluation & Architectural Blueprint**  
> System: **ADS (Antigravity Design System / Design System OS)**  
> Version: `1.0.0` | Evaluation Date: `November 2026` | Overall Score: `8.3 / 10`

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Current Architecture Deep-Dive](#2-current-architecture-deep-dive)
3. [Identified Gaps & Technical Bottlenecks](#3-identified-gaps--technical-bottlenecks)
4. [High-Fidelity Rendering & Standalone Export Architecture](#4-high-fidelity-rendering--standalone-export-architecture)
5. [Enterprise Component Generation Pipeline (AST-Driven)](#5-enterprise-component-generation-pipeline-ast-driven)
6. [Bidirectional Figma UI Conversion MCP Architecture](#6-bidirectional-figma-ui-conversion-mcp-architecture)
7. [Universal System Prompt for AI Coding Agents](#7-universal-system-prompt-for-ai-coding-agents)
8. [Comprehensive Scorecard & 10/10 Transition Roadmap](#8-comprehensive-scorecard--1010-transition-roadmap)

---

## 1. Executive Summary

The **Antigravity Design System (ADS)** is an enterprise-grade, closed-loop design system platform built to synchronize **Design Tokens**, **Component Specifications**, **Production React Code**, **Figma Canvas**, and **Autonomous AI Agents (Cursor, Claude, Copilot, Antigravity)** through Model Context Protocol (MCP).

### Core Strengths
- **Single Source of Truth**: W3C DTCG tokens with light/dark inversion semantics.
- **Strict Spatial Geometry**: Strict 4px baseline scale with decoupled 44px interactive touch envelopes per WCAG 2.5.5.
- **Full MCP Parity**: 20+ consolidated tools available across CLI Stdio and HTTP/SSE endpoints (`/api/mcp`).
- **Validated Schemas**: All 13 canonical components pass strict JSON Schema validation (`pnpm validate:specs`).

### Primary Areas for Growth
- Moving code generation from template-literal string interpolation to **Abstract Syntax Tree (AST)** synthesis.
- Implementing zero-dependency, precompiled standalone CSS bundles and vector snapshots inside export archives.
- Upgrading unilateral manual sync to **real-time bidirectional Figma canvas webhooks**.

---

## 2. Current Architecture Deep-Dive

ADS operates as a monorepo orchestrated with **Turborepo** and **pnpm workspaces**:

```mermaid
flowchart TB
    subgraph SOT["1. Single Source of Truth"]
        Tokens["W3C DTCG Tokens<br/>(/packages/tokens)"]
        Specs["Authoritative Component Specs<br/>(/spec/components/*.json)"]
    end

    subgraph CoreEngine["2. Core Compilation Engines"]
        TokenEngine["Token Engine<br/>(@ds-os/design-tokens)"]
        CompEngine["Component Engine<br/>(@dso/component-engine)"]
        CodeGen["Code Generator<br/>(@ds-os/code-generator)"]
        DocEngine["Documentation Engine<br/>(@dso/documentation-engine)"]
    end

    subgraph Integration["3. Integration & Serving Layer"]
        MCPServer["MCP Server<br/>Stdio (@ds-os/mcp-server)<br/>HTTP/SSE (@ds-os/web /api/mcp)"]
        FigmaAdapter["Figma Adapter & Plugin<br/>(@ds-os/figma-adapter & apps/figma-plugin)"]
        WebStudio["Web Workspace Studio<br/>(@ds-os/web Next.js 15 App Router)"]
    end

    subgraph Consumers["4. Downstream Consumers"]
        Cursor["Cursor / Claude / Copilot"]
        FigmaApp["Figma Desktop Canvas"]
        WebApps["Target React / Next.js Apps"]
        ExportZip["Production ZIP Bundle"]
    end

    Tokens & Specs --> TokenEngine & CompEngine
    TokenEngine & CompEngine --> CodeGen & DocEngine
    CodeGen & DocEngine --> MCPServer & FigmaAdapter & WebStudio
    MCPServer --> Cursor
    FigmaAdapter <--> FigmaApp
    WebStudio --> WebApps
    CodeGen --> ExportZip
```

### Monorepo Topology & Boundaries

| Tier | Package / App | Key Responsibilities |
| :--- | :--- | :--- |
| **Applications** | `apps/web` | Next.js 15 (React 19, Tailwind v4). Hosts Component Studio, Token Editor, Documentation Viewer, and embedded MCP SSE/HTTP server (`/api/mcp`, `/api/mcp/sse`). |
| | `apps/mcp-server` | Standalone CLI MCP daemon serving 20+ tools over Stdio for terminal agents, Claude Desktop, and Cursor. |
| | `apps/figma-plugin` | Vite + TypeScript plugin running in the Figma desktop sandbox to create variables and AutoLayout frames. |
| | `apps/worker` | Background asynchronous task processor for AI batch operations. |
| **Specifications** | `/spec/components/*.json` | JSON Schema-validated single source of truth for all 13 canonical components. |
| | `/packages/tokens` | Canonical W3C DTCG tokens with theme inversion and contrast curves. |
| **Engines** | `@ds-os/code-generator` | Compiles specs into React 19 + TypeScript components, CSS variables, Tailwind v4 `@theme`, and ZIP bundles. |
| | `@ds-os/figma-adapter` | Bidirectional variable mapper, AutoLayout vector generator, and drift detection. |
| | `@dso/documentation-engine` | Generates targeted markdown documentation tailored for developers, designers, and AI agents. |
| | `@ds-os/database` | Prisma ORM client with PostgreSQL schema, backed by local file-system cache (`.data/projects.json`). |

---

## 3. Identified Gaps & Technical Bottlenecks

### 1. Code Generation Uses Template Strings Instead of AST Synthesis
- **Problem**: `packages/code-generator/src/react-generator.ts` relies on literal template strings (`if (compLower === 'button')`).
- **Impact**: Makes generating novel composite components fragile, limits programmatic code transformation, and risks syntax errors if custom prop interfaces are injected.
- **Solution**: Refactor to **AST-based generation** using `ts-morph` or `@babel/generator` to guarantee valid TypeScript nodes before serialization.

### 2. Dual-State Data Store Drift (Prisma DB vs. Local Disk)
- **Problem**: The platform supports both a PostgreSQL DB via Prisma and a fallback file-based store (`.data/projects.json`).
- **Impact**: Server memory (`projectsListStore`) can become desynchronized if operations clear the database without clearing in-memory caches.
- **Solution**: Implement a unified **Repository Pattern** where local storage uses SQLite or transaction-locked JSON persistence.

### 3. Canonical Catalog (13) vs. Roadmap Catalog (41)
- **Problem**: Only 13 components are canonicalized with JSON schemas, Figma vector scripts, and dimension contracts. 41 extended components exist in `packages/ui` without formal `/spec/components/*.json` schemas.
- **Solution**: Graduate all 41 components into the canonical schema catalog so they can be queried with `get_component_dimensions`.

---

## 4. High-Fidelity Rendering & Standalone Export Architecture

### Problems in Current Export Bundles
1. **Uncompiled Tailwind v4 `@theme`**: The export ZIP bundles `theme.css` with `@theme` directives. Non-Tailwind v4 receiving applications cannot resolve the classes.
2. **Missing Pre-rendered Visual Snapshots**: The exported bundle contains only raw source code; visual previews require local dev servers.
3. **External Icon Dependencies**: Generated components require `lucide-react`. If missing in the host app, runtime crashes occur.

### Proposed Production-Grade Export Architecture

```mermaid
flowchart LR
    Spec["Component Spec + Tokens"] --> Bundler["Export Bundler Engine"]
    
    subgraph MultiTarget["Multi-Target Compilation Pipeline"]
        TailwindCompiler["PostCSS / Tailwind v4 Compiler"] --> PrecompiledCSS["dist/ads.min.css (Zero-Dependency)"]
        HeadlessRenderer["@resvg / Headless Chromium"] --> VisualAssets["previews/*.svg & previews/*.png"]
        IconInliner["SVG Path Inliner"] --> SelfContainedReact["Self-Contained Components"]
        DocCompiler["Living Doc Engine"] --> OfflineHTML["docs/index.html (Offline Interactive Docs)"]
    end

    Bundler --> MultiTarget
    MultiTarget --> FinalZIP["Production ZIP Archive"]
```

### Architectural Upgrades for Exports:
1. **Precompiled Standalone CSS (`dist/ads.min.css`)**:
   - In `bundle-generator.ts`, execute PostCSS with Tailwind v4 compilation to produce a standalone CSS file containing all utilities (`bg-[var(--action-primary)]`, `rounded-[var(--radius-md)]`).
2. **Headless Visual Snapshots (`previews/`)**:
   - Use `@resvg/resvg-js` to render vector SVG previews for every component in both Light and Dark themes directly into the ZIP archive (`previews/<Component>-light.svg`).
3. **Self-Contained Inline SVG Icons**:
   - Provide an option to bundle pure inline SVG vector paths directly inside components, removing the mandatory `lucide-react` peer dependency.
4. **Offline Interactive HTML Documentation**:
   - Include a pre-rendered `docs/index.html` with zero external network dependencies, featuring live client-side search and variant preview adapters.

---

## 5. Enterprise Component Generation Pipeline (AST-Driven)

```mermaid
sequenceDiagram
    participant User as Developer / AI Agent
    participant Spec as Canonical Spec (/spec)
    participant AST as AST Compiler (ts-morph)
    participant Radix as Headless Primitives
    participant Validator as Compliance Auditor

    User->>Spec: Request Component Generation
    Spec->>AST: Load Anatomy, Props, 4-Way Padding & States
    AST->>Radix: Bind Headless Keyboard & ARIA Handlers
    AST->>AST: Inject Strict Tailwind v4 Semantic Classes
    AST->>Validator: Run Static Token Audit (Zero Hex, 4px Grid)
    Validator-->>AST: 100% Compliant
    AST-->>User: Output Production Component (.tsx + .stories.tsx + .test.tsx)
```

### 1. Decoupling Visual Styling from Accessibility Mechanics
All complex interactive components must wrap verified headless primitives:
- `Checkbox`, `RadioGroup`, `Switch` $\rightarrow$ `@radix-ui/react-checkbox`, `@radix-ui/react-radio-group`, `@radix-ui/react-switch`
- `Dialog`, `Drawer` $\rightarrow$ `@radix-ui/react-dialog`
- `SegmentedControl` $\rightarrow$ `@radix-ui/react-tabs`
- `Select`, `Dropdown` $\rightarrow$ `@radix-ui/react-select`

### 2. Standard 4-File Output Contract Per Generated Component
Every generated component must output a complete package:
```text
components/<Component>/
├── <Component>.tsx           # Production React 19 component (forwardRef, semantic tokens)
├── <Component>.types.ts      # TypeScript interfaces and variant types
├── <Component>.stories.tsx   # Visual showcase of all variants × states
└── <Component>.test.tsx      # Automated a11y (axe-core) & hit area validation
```

---

## 6. Bidirectional Figma UI Conversion MCP Architecture

```mermaid
flowchart TD
    subgraph FigmaCanvas["Figma Desktop Canvas"]
        FigmaNode["Selected Frame / Component Set"]
    end

    subgraph MCPFigma["ADS Figma MCP Tools"]
        T1["figma_extract_node_tree<br/>(Reads AutoLayout, padding, fills, vectors)"]
        T2["figma_node_to_spec<br/>(Normalizes to 4px grid & token aliases)"]
        T3["figma_spec_to_react<br/>(Synthesizes clean Tailwind JSX)"]
        T4["figma_publish_canvas<br/>(Constructs native Figma ComponentSet)"]
    end

    subgraph Codebase["Codebase"]
        SpecFile["/spec/components/<Component>.json"]
        ReactFile["packages/ui/src/<component>.tsx"]
    end

    FigmaNode -->|Selection ID| T1
    T1 --> T2
    T2 --> SpecFile
    SpecFile --> T3
    T3 --> ReactFile
    ReactFile -->|Reverse Push| T4
    T4 -->|Construct AutoLayout Nodes| FigmaCanvas
```

### Essential MCP Tools for Figma Conversion:

1. **`figma_extract_node_tree`**:
   - Inspects `layoutMode` (`HORIZONTAL` / `VERTICAL`), 4-way padding, `itemSpacing`, `fills`, `strokes`, `cornerRadius`, and text nodes.
2. **`figma_node_to_spec`**:
   - Automatically maps raw pixel values to nearest 4px tokens and hex colors to semantic variables. Outputs `/spec/components/<Component>.json`.
3. **`figma_publish_canvas`**:
   - Takes a canonical component spec and uses Figma Plugin APIs (`figma.createComponent()`, `figma.combineAsVariants()`) to generate native AutoLayout components with variant and boolean properties on the canvas.
4. **`figma_detect_drift`**:
   - Computes dimensional and color delta between canvas nodes and code contracts.

---

## 7. Universal System Prompt for AI Coding Agents

```markdown
# SYSTEM PROMPT: ADS (Antigravity Design System) AI Architect

You are the authoritative design technologist and UI engineer for ADS (Antigravity Design System).
Your mission is to write, refactor, and maintain production React components with 100% design system compliance and zero specification drift.

## 1. Non-Negotiable Directives

1. ZERO RAW HEX OR ARBITRARY PIXELS:
   - Raw hex values (#ffffff, #111827, #3b82f6) are STRICTLY FORBIDDEN in JSX or CSS.
   - Always use semantic tokens:
     * Actions: var(--action-primary), var(--action-primary-foreground), var(--action-primary-hover)
     * Surfaces: var(--surface-primary), var(--surface-secondary), var(--surface-tertiary)
     * Borders: var(--border-default), var(--border-strong), var(--border-subtle)
     * Text: var(--text-primary), var(--text-secondary), var(--text-tertiary)
   - Arbitrary pixel overrides like `p-[13px]` or `gap-[7px]` are strictly forbidden. All spacing must conform to the 4px baseline grid (4px, 8px, 12px, 16px, 20px, 24px, 32px, 48px).

2. SPEC FIRST:
   - Every component's single source of truth is `/spec/components/<Component>.json`.
   - Before writing or editing component code, inspect the canonical spec using `get_component_details` or read the JSON spec file.
   - Never invent component variants, sizes, or props not defined in the specification.

3. PRESERVE 4-WAY PADDING GEOMETRY:
   - Never replace asymmetric padding (e.g. py-2 px-4) with uniform padding (p-3).
   - Query `get_component_dimensions` to retrieve exact top, right, bottom, and left numerical dimensions.

4. 44px INTERACTIVE TOUCH TARGETS:
   - Per WCAG 2.5.5, every interactive control (Button, IconButton, Checkbox, Switch, RadioGroup, Chip, Tab, Link) must maintain an interactive hit area of at least 44×44px.
   - If visual height is smaller (e.g. Checkbox 20px, Switch 24px), preserve the 44px target using padding or accessible click-target wrappers.

5. ACCESSIBILITY & FOCUS RINGS:
   - Never remove outline (`outline: none`) without providing a visible focus ring (`focus-visible:ring-2 focus-visible:ring-[var(--action-primary)]`).
   - All interactive controls must have accessible names (`aria-label` or connected `<label htmlFor="...">`).

## 2. MCP Tool Workflow

When executing any UI task:
1. `get_all_design_tokens`: Query available color, spacing, radius, and typography tokens.
2. `get_component_details`: Inspect the authoritative props, variants, states, and anatomy.
3. `get_component_dimensions`: Retrieve exact heights, widths, and 4-way padding.
4. `get_component_react_code`: Retrieve reference implementation.
5. `validate_design_system_compliance`: Run compliance audit on your generated code. Ensure `violationsCount === 0` before presenting code.
```

---

## 8. Comprehensive Scorecard & 10/10 Transition Roadmap

| Dimension | Weight | Score | Evaluation Details |
| :--- | :---: | :---: | :--- |
| **Monorepo & Package Architecture** | 15% | **8.5 / 10** | Clean package isolation, Turborepo caching, and TypeScript boundaries. Minus 1.5 for dual-state storage redundancy (Prisma DB vs. local `.data/` cache). |
| **Token System & DTCG Specification** | 15% | **9.0 / 10** | W3C DTCG format, light/dark dual mode, mathematical 4px grid, and WCAG contrast validation. Near-flawless token foundation. |
| **MCP Server & Tooling Parity** | 20% | **9.0 / 10** | 20+ consolidated tools across Stdio and HTTP/SSE. Full tool parity verified, dynamic stats sync, and static compliance audit built in. |
| **Figma Integration & AutoLayout** | 15% | **8.0 / 10** | High-fidelity canvas generation with native variable collections, multi-mode binding, and auto-generated pill/square vectors. Lacks real-time bidirectional webhook sync. |
| **Component Engine & Code Generation** | 15% | **7.5 / 10** | 13 canonical components are high quality. Deducted 2.5 points because code generator uses template string branching rather than AST-based compilation, and 41 roadmap components lack spec schemas. |
| **Export & Documentation Engine** | 10% | **8.0 / 10** | Audience-targeted docs (developer, designer, agent) and ZIP bundler. Deducted 2.0 for missing standalone precompiled CSS and headless preview snapshots in the ZIP. |
| **Test Coverage & Quality Assurance** | 10% | **7.5 / 10** | Unit test suite covers schemas, MCP tools, and theme contrast. Deducted 2.5 because visual regression tests require local running fixtures. |

### Overall Weighted Score: **8.3 / 10**

---

### Actionable Roadmap to Reach 10 / 10

```mermaid
flowchart LR
    Current["Current State<br/>(Score: 8.3/10)"] --> Phase1["Phase 1: AST Code Generation<br/>(Target: 8.8/10)"]
    Phase1 --> Phase2["Phase 2: Complete 54 Component Specs<br/>(Target: 9.3/10)"]
    Phase2 --> Phase3["Phase 3: Bidirectional Figma Webhooks<br/>(Target: 9.7/10)"]
    Phase3 --> Phase4["Phase 4: Standalone Precompiled Exports<br/>(Target: 10/10)"]
```

1. **Phase 1: AST Code Generation (Target: 8.8/10)**
   - Replace template literals in `@ds-os/code-generator` with `ts-morph` AST synthesis.
   - Wrap interactive form controls with `@radix-ui` primitives for flawless accessibility.

2. **Phase 2: Complete 54 Component Specs (Target: 9.3/10)**
   - Graduate the remaining 41 roadmap components from `packages/ui` into `/spec/components/*.json`.
   - Verify every component with `pnpm validate:specs`.

3. **Phase 3: Bidirectional Figma Webhooks (Target: 9.7/10)**
   - Implement real-time canvas change notifications into Next.js API endpoints.
   - Add automated PR generation when Figma variables change.

4. **Phase 4: Standalone Precompiled Exports (Target: 10/10)**
   - Bundle precompiled `ads.min.css` and `@resvg` vector previews inside export ZIPs.
   - Package offline interactive HTML documentation viewer.
