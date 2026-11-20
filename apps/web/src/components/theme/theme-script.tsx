/**
 * Zero-Flash Pre-Hydration Theme Script.
 * Injected directly into <head> to synchronously resolve and set
 * document.documentElement.dataset.theme and colorScheme before the browser paints.
 */
export function ThemeScript() {
  const scriptContent = `(function() {
    try {
      var storageKey = 'dso-theme-preference';
      var saved = localStorage.getItem(storageKey);
      var preference = (saved === 'light' || saved === 'dark' || saved === 'system') ? saved : 'system';
      var resolved = preference;
      if (preference === 'system') {
        resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
      if (resolved === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      document.documentElement.dataset.theme = 'light';
      document.documentElement.style.colorScheme = 'light';
      document.documentElement.classList.remove('dark');
    }
  })();`

  return (
    <script
      id="dso-theme-script"
      dangerouslySetInnerHTML={{ __html: scriptContent }}
    />
  )
}

