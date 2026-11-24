import type { ComponentSpecV2 } from '@ds-os/spec-schema'

export interface OfflineDocsOptions {
  title?: string
  description?: string
  version?: string
  tokensCss?: string
  components: ComponentSpecV2[]
}

/**
 * Generates a self-contained, zero-dependency offline HTML documentation page
 * with live interactive previews, token references, and accessibility specs.
 */
export function generateOfflineDocsHtml(options: OfflineDocsOptions): string {
  const {
    title = 'Antigravity Design System — Living Documentation',
    description = 'Authoritative design system specifications, tokens, and components.',
    version = '2.0.0',
    tokensCss = '',
    components = [],
  } = options

  const componentCards = components
    .map((comp) => {
      const padding = comp.visualBox.padding
      const states = comp.states.map((s: { name: string }) => s.name).join(', ') || 'default'
      const variants = comp.variants.map((v: { name: string; values: string[] }) => `${v.name} (${v.values.join('/')})`).join(', ') || 'default'

      return `
      <section class="comp-card" id="${comp.id}">
        <div class="comp-header">
          <div>
            <h3 class="comp-name">${comp.name}</h3>
            <span class="comp-category badge">${comp.category}</span>
            <span class="comp-version badge badge-muted">v${comp.version}</span>
          </div>
          <p class="comp-desc">${comp.description}</p>
        </div>

        <div class="comp-preview-box">
          <div class="preview-stage">
            <button class="ads-interactive-demo" style="
              padding: ${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px;
              min-width: ${comp.hitTarget.minWidth}px;
              min-height: ${comp.hitTarget.minHeight}px;
              border-radius: ${comp.visualBox.borderRadius || 'var(--radius-md, 8px)'};
            ">
              ${comp.name} Preview
            </button>
          </div>
        </div>

        <div class="comp-specs">
          <div class="spec-block">
            <h4>Geometry & 4-Way Padding (4px Grid)</h4>
            <div class="spec-grid">
              <div>Top: <code>${padding.top}px</code></div>
              <div>Right: <code>${padding.right}px</code></div>
              <div>Bottom: <code>${padding.bottom}px</code></div>
              <div>Left: <code>${padding.left}px</code></div>
            </div>
            <p class="hit-target-note">Touch Target Envelope: <code>${comp.hitTarget.minWidth}x${comp.hitTarget.minHeight}px</code> (WCAG 2.5.5)</p>
          </div>

          <div class="spec-block">
            <h4>Variants & States</h4>
            <p><strong>Variants:</strong> ${variants}</p>
            <p><strong>States:</strong> ${states}</p>
          </div>

          <div class="spec-block">
            <h4>Accessibility & ARIA</h4>
            <p><strong>Role:</strong> <code>${comp.accessibility?.role || 'button'}</code></p>
            <p><strong>Keyboard:</strong> ${comp.accessibility?.keyboardNavigation?.join(', ') || 'Enter, Space'}</p>
          </div>
        </div>
      </section>
      `
    })
    .join('\n')

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} v${version}</title>
  <style>
    /* Embedded Design Tokens */
    ${tokensCss}

    :root {
      --font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      --bg-primary: #09090B;
      --bg-secondary: #111113;
      --bg-tertiary: #18181B;
      --text-primary: #FAFAFA;
      --text-secondary: #D4D4D8;
      --text-muted: #71717A;
      --border-default: rgba(255, 255, 255, 0.1);
      --action-primary: #F9F9F9;
      --action-primary-foreground: #121212;
    }

    [data-theme="light"] {
      --bg-primary: #FFFFFF;
      --bg-secondary: #FAFAFA;
      --bg-tertiary: #F4F4F5;
      --text-primary: #09090B;
      --text-secondary: #3F3F46;
      --text-muted: #A1A1AA;
      --border-default: rgba(0, 0, 0, 0.1);
      --action-primary: #18181B;
      --action-primary-foreground: #FFFFFF;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-family);
      background-color: var(--bg-primary);
      color: var(--text-primary);
      line-height: 1.5;
      padding: 32px 24px;
    }

    header {
      max-width: 1200px;
      margin: 0 auto 40px auto;
      border-bottom: 1px solid var(--border-default);
      padding-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .theme-toggle-btn {
      background: var(--bg-secondary);
      color: var(--text-primary);
      border: 1px solid var(--border-default);
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
    }

    main {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .comp-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-default);
      border-radius: 12px;
      padding: 24px;
    }

    .comp-header { margin-bottom: 20px; }
    .comp-name { font-size: 20px; font-weight: 600; display: inline-block; margin-right: 12px; }
    .badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 9999px;
      background: var(--bg-tertiary);
      border: 1px solid var(--border-default);
    }
    .badge-muted { opacity: 0.8; }
    .comp-desc { margin-top: 6px; color: var(--text-secondary); font-size: 14px; }

    .comp-preview-box {
      background: var(--bg-primary);
      border: 1px solid var(--border-default);
      border-radius: 8px;
      padding: 40px 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 24px;
    }

    .ads-interactive-demo {
      background: var(--action-primary);
      color: var(--action-primary-foreground);
      border: none;
      font-weight: 500;
      font-size: 14px;
      cursor: pointer;
      transition: opacity 0.15s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .ads-interactive-demo:hover { opacity: 0.9; }

    .comp-specs {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      border-top: 1px solid var(--border-default);
      padding-top: 20px;
    }

    .spec-block h4 {
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      margin-bottom: 8px;
    }
    .spec-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
      font-size: 13px;
    }
    .hit-target-note { margin-top: 8px; font-size: 12px; color: var(--text-secondary); }
    code { font-family: monospace; background: var(--bg-tertiary); padding: 1px 4px; border-radius: 4px; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${title}</h1>
      <p style="color: var(--text-secondary); font-size: 14px;">${description}</p>
    </div>
    <button class="theme-toggle-btn" onclick="toggleTheme()">Toggle Theme</button>
  </header>

  <main>
    ${componentCards}
  </main>

  <script>
    function toggleTheme() {
      const html = document.documentElement;
      const current = html.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
    }
  </script>
</body>
</html>
`
}
