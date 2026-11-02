import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'New Design System' }

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">New Design System</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Describe your product and generate a complete design system.</p>
      </div>

      <div
        style={{
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-lg)',
          padding: '2rem',
        }}
      >
        <form>
          {/* Project name */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label
              htmlFor="project-name"
              style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--text-primary)',
              }}
            >
              Project name
            </label>
            <input
              id="project-name"
              type="text"
              placeholder="My Design System"
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-input, transparent)',
                color: 'var(--text-primary)',
                fontSize: '0.875rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Description */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label
              htmlFor="product-description"
              style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--text-primary)',
              }}
            >
              Describe your product and visual direction
            </label>
            <textarea
              id="product-description"
              rows={5}
              placeholder="A modern SaaS dashboard with a clean, minimal aesthetic. Neutral grays with a blue accent palette…"
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-input, transparent)',
                color: 'var(--text-primary)',
                fontSize: '0.875rem',
                outline: 'none',
                resize: 'vertical',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Framework */}
          <div style={{ marginBottom: '2rem' }}>
            <label
              htmlFor="framework"
              style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--text-primary)',
              }}
            >
              Framework
            </label>
            <select
              id="framework"
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-input, transparent)',
                color: 'var(--text-primary)',
                fontSize: '0.875rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            >
              <option value="react">React</option>
              <option value="nextjs">Next.js</option>
              <option value="vue">Vue</option>
              <option value="svelte">Svelte</option>
            </select>
          </div>

          {/* Submit */}
          <button
            type="submit"
            style={{
              padding: '0.625rem 1.25rem',
              background: 'var(--accent-primary, #6366f1)',
              color: 'var(--text-on-accent, #fff)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Generate Design System →
          </button>
        </form>
      </div>

      <div className="mt-8 rounded-[var(--radius-lg)] border border-dashed border-[var(--border-default)] py-20 text-center">
        <p className="text-sm text-[var(--text-tertiary)]">Coming in Phase 4</p>
      </div>
    </div>
  )
}
