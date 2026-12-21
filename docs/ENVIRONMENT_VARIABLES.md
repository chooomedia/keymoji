# Environment Variables - Best Practices

This document describes how to manage environment variables in Keymoji.

## File Structure

### `.env.example` (Versioned)

-   **Purpose:** Template file showing all available environment variables
-   **Status:** Committed to Git
-   **Content:** Placeholder values only (no real secrets)

### `.env.local` (Not Versioned)

-   **Purpose:** Local development configuration
-   **Status:** Ignored by Git (`.gitignore`)
-   **Content:** Your actual secret values for local development
-   **Priority:** Highest (overrides all other files)

### `.env` (Optional, Not Versioned)

-   **Purpose:** Shared defaults for the team (optional)
-   **Status:** Ignored by Git (`.gitignore`)
-   **Priority:** Medium

### `.env.development` / `.env.production` (Optional, Not Versioned)

-   **Purpose:** Environment-specific overrides
-   **Status:** Ignored by Git (`.gitignore`)
-   **Priority:** Medium-high

## Loading Priority

The environment loader uses the following priority (highest first):

1. `.env.local` - Highest priority (local overrides)
2. `.env.development` / `.env.production` - Environment-specific
3. `.env` - Shared defaults
4. `.env.example` - Fallback template (with warning)

## Setup Instructions

### For Local Development

1. **Copy the template:**

    ```bash
    cp .env.example .env.local
    ```

2. **Fill in your values:**

    ```bash
    # Edit .env.local with your actual values
    nano .env.local
    ```

3. **Generate tokens (if needed):**

    ```bash
    npm run generate:token:dev
    ```

4. **Restart your dev server:**
    ```bash
    npm run dev
    ```

### For Production

Set environment variables in your deployment platform:

-   **Vercel:** Project Settings → Environment Variables
-   **Other platforms:** Follow their documentation

## Available Variables

### Apertus Token (Server-Side Only)

The Apertus n8n token is kept server-side only. The frontend calls
`/api/story` on the Vercel backend, which authenticates against n8n using
`N8N_APERTUS_TOKEN` (Vercel Environment Variable, Production/Preview).

The frontend does **not** need an Apertus token. The old
`VITE_N8N_APERTUS_TOKEN` has been removed; local helper scripts
(`scripts/check-apertus-token.js`, `tests/test-n8n-webhook.sh`) read
`N8N_APERTUS_TOKEN` from `.env.local`.

### Client Variables (Bundle)

**⚠️ Security Note:** These URLs should be set via environment variables and never committed to public repositories.

-   `VITE_API_URL` - API base URL (optional, fallback `https://its.keymoji.wtf/api`)
-   `VITE_WEBHOOK_APERTUS_TEST` - Full Apertus webhook URL (optional; GitHub Secret `WEBHOOK_APERTUS_TEST` in CI)
-   `PORT` - Development server port (default: `4200`)
-   `HOST` - Development server host (default: `localhost`)

The client must never contain an n8n host or credentials. `webpack/utils/environment.js`
blocks `VITE_N8N_URL`, `N8N_URL`, `VITE_N8N_APERTUS_TOKEN` and `N8N_APERTUS_TOKEN`
from the DefinePlugin injection (client denylist), even if a local `.env*` file still
lists them.

### Build-Time Variables (Node Steps Only, Never Bundled)

-   `VITE_API_URL` - Backend base URL, also read by `scripts/generate-blog-static.js`
    (process.env of the build step, then `.env.production`). The script calls the public
    backend endpoint `GET {VITE_API_URL}/blog` (keymoji-backend `api/blog.js`), which
    proxies the n8n blog-posts webhook server-side and carries `N8N_WEBHOOK_SECRET`
    itself. Without a valid value the script falls back to `https://its.keymoji.wtf/api`
    and skips blog shells on failure. The former `N8N_BLOG_WEBHOOK_URL` (GitHub Secret
    `WEBHOOK_BASE`) is gone: the build needs no n8n host and no credentials anymore.
-   `BLOG_STATIC_FIXTURE` - Local JSON fixture path for offline testing of the blog
    generator (no network call).
-   `DEV_API_PROXY_TARGET` / `VERCEL_AUTOMATION_BYPASS_SECRET` - Dev-server proxy only
    (`webpack/start.js`), see `.env.example`.
-   `WEBHOOK_TEST_BASE` - Removed: the secret existed in GitHub but no code ever read it.

### Runtime Blog Data

`src/utils/blogApi.ts` fetches `WEBHOOKS.BLOG.POSTS` (`{VITE_API_URL}/blog`) at runtime
with a 10-minute cache and a localStorage fallback. The backend endpoint returns only
allowlisted fields, no drafts, and name-only `author`/`creator`.
`scripts/generate-blog-static.js` still writes `build/blog-data/posts.json` as a build
artifact (sanitized content, all supported language variants).

## Webpack Configuration

The project uses Webpack with custom environment variable handling:

-   **Frontend variables:** Must be prefixed with `VITE_` to be available via `import.meta.env.*`
-   **Build-Node variables:** Read via `process.env.*` inside Node steps (blog generator, dev proxy)
-   **Loading:** Handled by `webpack/utils/environment.js` (includes `.env.production` when building with `mode: 'production'`)
-   **Injection:** Single owner `webpack/utils/plugins.js` via `DefinePlugin` (process.env, import.meta.env incl. MODE/PROD/DEV); `webpack/build.js` no longer defines its own
-   **Denylist:** n8n host/token keys never reach the client (see above)

## Best Practices

### ✅ DO

-   Use `.env.local` for local development secrets
-   Keep `.env.example` up-to-date with all available variables
-   Use descriptive variable names with clear documentation
-   Generate secure tokens (64+ characters)
-   Set production variables in your deployment platform

### ❌ DON'T

-   Commit `.env.local` or `.env` to Git
-   Share secrets via email or chat
-   Use the same token for development and production
-   Hardcode secrets in source code
-   Use weak or predictable tokens

## Troubleshooting

### Variables not available in frontend

**Problem:** `import.meta.env.VITE_*` is `undefined`

**Solutions:**

1. Ensure variable starts with `VITE_` prefix
2. Check that variable is in `.env.local`
3. Restart dev server (`npm run dev`)
4. Check Webpack build output for warnings

### Token not working

**Problem:** Apertus webhook rejects requests

**Solutions:**

1. Verify token in `.env.local` matches token in n8n workflow
2. Regenerate token: `npm run generate:token:dev`
3. Update n8n workflow "Set Expected Token" node
4. Check browser console for warnings

### Development vs Production

**Problem:** Different behavior in development vs production

**Solutions:**

1. Check that `.env.local` is not used in production builds
2. Verify production variables are set in Vercel
3. Use environment-specific files (`.env.development`, `.env.production`)
4. Check Webpack mode (development vs production)

## Security Notes

-   **Never commit secrets:** All `.env` files except `.env.example` are in `.gitignore`
-   **Rotate tokens regularly:** Especially if exposed or compromised
-   **Use different tokens:** Separate tokens for development and production
-   **Validate tokens:** Ensure tokens meet security requirements (64+ characters)
-   **Review access:** Regularly review who has access to production tokens

## Related Files

-   `webpack/utils/environment.js` - Environment loader
-   `webpack/utils/plugins.js` - Variable injection
-   `src/config/api.js` - API configuration
-   `src/utils/storyModeAI.ts` - Calls `/api/story` proxy (no client-side token needed)
-   `tests/test-n8n-webhook.sh` - Reads token from `.env.local`

## Additional Resources

-   [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
-   [Webpack Environment Variables](https://webpack.js.org/guides/environment-variables/)
-   [dotenv Documentation](https://github.com/motdotla/dotenv)

---

**Last Updated:** 2026-12-21  
**Maintained by:** Christopher Matt
