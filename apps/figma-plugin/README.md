# Design System OS — Figma Studio Plugin

This plugin connects Figma directly to Design System OS (local development and live production Vercel environments), syncing variables, design tokens, and publishing canonical components to your Figma canvas.

---

## 1. Network Access & Allowed Domains (`manifest.json`)

Figma plugins enforce strict network domain security. To allow the plugin to communicate with your local machine and your live production deployment, the plugin manifest (`manifest.json`) is configured as follows:

```json
{
  "name": "Design System OS",
  "api": "1.0.0",
  "main": "dist/code.js",
  "ui": "dist/index.html",
  "editorType": ["figma"],
  "documentAccess": "dynamic-page",
  "networkAccess": {
    "allowedDomains": [
      "http://localhost:3000",
      "http://localhost:3001",
      "https://*.vercel.app",
      "https://*"
    ],
    "devAllowedDomains": [
      "http://localhost:3000",
      "http://localhost:3001",
      "https://*.vercel.app",
      "https://*"
    ],
    "reasoning": "Synchronize design tokens and components with Design System OS live and local servers"
  }
}
```

---

## 2. Environment Configuration (`.env`)

In your root `.env` and `apps/web/.env.local`, the following environment variables define allowed domains and configuration for Figma integration:

```env
# Figma Integration & Network Access
FIGMA_CLIENT_ID="your_client_id"
FIGMA_CLIENT_SECRET="your_client_secret"
FIGMA_REDIRECT_URI="http://localhost:3000/api/v1/integrations/figma/callback"
FIGMA_ENCRYPTION_KEY="ds-os-figma-aes-256-gcm-secret-key-32b"

FIGMA_ALLOWED_DOMAINS="http://localhost:3000,http://localhost:3001,https://*.vercel.app,https://*"
FIGMA_DEV_ALLOWED_DOMAINS="http://localhost:3000,http://localhost:3001,https://*.vercel.app,https://*"
FIGMA_NETWORK_ACCESS='{"allowedDomains":["http://localhost:3000","http://localhost:3001","https://*.vercel.app","https://*"],"devAllowedDomains":["http://localhost:3000","http://localhost:3001","https://*.vercel.app","https://*"],"reasoning":"Synchronize design tokens and components with Design System OS live and local servers"}'
NEXT_PUBLIC_FIGMA_ALLOWED_DOMAINS="http://localhost:3000,http://localhost:3001,https://*.vercel.app,https://*"
```

---

## 3. How to Switch from Localhost to Live Vercel URL

### Step A: When Running the Figma Plugin
1. Open the **Design System OS** plugin in Figma.
2. Click on the **Connect / Export** tab in the top navigation bar.
3. In the **Host Endpoint** field, change:
   - **From:** `http://localhost:3000`
   - **To:** `https://your-production-app.vercel.app` (e.g. `https://ai-design-system-web.vercel.app`)
4. Click **Refresh Projects** or **Fetch Canonical Spec from Server**.
   - The plugin will connect to your live Vercel deployment.
   - It discovers all projects and synchronizes tokens and components.
   - The plugin automatically stores and persists this endpoint in `localStorage`.

### Step B: When Deploying to Vercel
In your Vercel project dashboard (or `.env.production`):
1. Set `NEXT_PUBLIC_APP_URL` to your production URL:
   ```env
   NEXT_PUBLIC_APP_URL="https://your-production-app.vercel.app"
   ```
2. Set `FIGMA_REDIRECT_URI` to your production callback:
   ```env
   FIGMA_REDIRECT_URI="https://your-production-app.vercel.app/api/v1/integrations/figma/callback"
   ```

---

## 4. Building the Plugin
To compile changes to the plugin:
```bash
# From workspace root:
pnpm --filter @ds-os/figma-plugin build
```
This builds both `dist/code.js` and `dist/index.html` (bundled single-file UI).

