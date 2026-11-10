import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/providers/theme-provider'
import { ThemeScript } from '@/components/theme/theme-script'

export const metadata: Metadata = {
  title: {
    default: 'Design System OS',
    template: '%s | Design System OS',
  },
  description:
    'AI-powered platform to generate, manage and distribute complete production-ready design systems.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.addEventListener('error', function(e) {
                if (e.message && (e.message.indexOf('Loading chunk') !== -1 || e.message.indexOf('ChunkLoadError') !== -1)) {
                  window.location.reload();
                }
              });
              window.addEventListener('unhandledrejection', function(e) {
                if (!e.reason || e.reason instanceof Event || (typeof e.reason === 'object' && !(e.reason instanceof Error))) {
                  e.preventDefault();
                  console.warn('[HandledRejection prevented DevOverlay crash]:', e.reason);
                }
              });
            `,
          }}
        />
      </head>
      <body>
        <ThemeProvider initialTheme="system">
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}

