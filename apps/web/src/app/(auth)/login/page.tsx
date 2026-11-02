/**
 * Empty login page — placeholder only.
 * No real authentication is implemented yet.
 * A stubbed dev session is used throughout the app (DEV_USER_ID).
 */
export default function LoginPage() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--background)',
      }}
    >
      <div style={{ width: '100%', maxWidth: '360px', padding: '0 24px' }}>
        {/* Wordmark */}
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <span
            style={{
              fontSize: '20px',
              fontWeight: '600',
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
            }}
          >
            Design System OS
          </span>
        </div>

        {/* Card */}
        <div
          style={{
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-lg)',
            padding: '32px',
          }}
        >
          <h1
            style={{
              fontSize: '18px',
              fontWeight: '600',
              color: 'var(--text-primary)',
              marginBottom: '8px',
            }}
          >
            Sign in
          </h1>
          <p
            style={{
              fontSize: '14px',
              color: 'var(--text-secondary)',
              marginBottom: '28px',
            }}
          >
            Authentication is not implemented yet. Continue to use the app as a dev user.
          </p>

          {/* Email field — visual placeholder */}
          <div style={{ marginBottom: '16px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '500',
                color: 'var(--text-primary)',
                marginBottom: '6px',
              }}
            >
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              disabled
              style={{
                width: '100%',
                padding: '10px 12px',
                fontSize: '14px',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--text-tertiary)',
                cursor: 'not-allowed',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Continue button — links straight to dashboard */}
          <a
            href="/dashboard"
            style={{
              display: 'block',
              width: '100%',
              padding: '11px 20px',
              fontSize: '14px',
              fontWeight: '500',
              textAlign: 'center',
              color: 'var(--action-primary-foreground)',
              backgroundColor: 'var(--action-primary)',
              borderRadius: 'var(--radius-md)',
              textDecoration: 'none',
              transition: 'background-color 150ms ease',
            }}
          >
            Continue to Dashboard →
          </a>
        </div>

        <p
          style={{
            marginTop: '20px',
            textAlign: 'center',
            fontSize: '12px',
            color: 'var(--text-tertiary)',
          }}
        >
          Auth placeholder — no credentials required
        </p>
      </div>
    </div>
  )
}

