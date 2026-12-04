import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { headersFile, inlineScripts, parseHeadersFile, securityHeaders } from './src/lib/securityHeaders.ts';
import { robotsTxt, sitemapXml } from './src/lib/seoFiles.ts';
import { checkSupabaseConfig, describeConfigProblem } from './src/lib/supabaseConfig.ts';
import { withKeyboardResize } from './src/lib/viewportMeta.ts';

// Netlify sets CONTEXT to "production", "deploy-preview", "branch-deploy" or "dev".
// Anything that is not the production site counts as a test build.
const context = process.env.CONTEXT ?? (process.env.NODE_ENV === 'production' ? 'local-build' : 'dev');

// The address link previews point to (og:url, og:image must be absolute). Netlify sets URL to the
// site's main address (service-hub.ro once the domain is moved, T19) and DEPLOY_PRIME_URL to a
// preview's own address.
const siteUrl = (
  (context === 'production' ? process.env.URL : process.env.DEPLOY_PRIME_URL ?? process.env.URL) ?? 'https://service-hub.ro'
).replace(/\/+$/, '');

export default defineConfig(({ command, mode }) => {
  const viteEnv = loadEnv(mode, process.cwd(), 'VITE_');
  // On Netlify a build without a usable Supabase address would publish a site that cannot reach
  // the database; stop it here with the reason instead (the variables are read at build time).
  if (command === 'build' && process.env.NETLIFY === 'true') {
    const config = checkSupabaseConfig(viteEnv.VITE_SUPABASE_URL, viteEnv.VITE_SUPABASE_ANON_KEY);
    if (!config.ok) {
      throw new Error(
        `${describeConfigProblem(config.problem)} (Netlify context "${context}"). ` +
          'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Netlify → Site configuration → ' +
          'Environment variables, scope "Builds", for all deploy contexts, then retry the deploy.',
      );
    }
  }

  return {
    plugins: [
      // The app's own JSX runtime keeps hyphenated words whole (src/jsx); the unit tests use React's.
      react(process.env.VITEST ? {} : { jsxImportSource: 'service-hub-jsx' }),
      {
        name: 'site-url',
        transformIndexHtml: (html: string) => html.replaceAll('%SITE_URL%', siteUrl),
      },
      {
        // The Android app (APP_PLATFORM=android, android.yml): the page gets shorter for the
        // keyboard. Written into the page itself, as when it worked on every tester's phone (10 Oct);
        // added later by script it was not taken into account on some phones. Not on the site:
        // Safari on the iPhone cut the page with it.
        name: 'android-keyboard',
        transformIndexHtml: (html: string) =>
          process.env.APP_PLATFORM === 'android' ? withKeyboardResize(html) : html,
      },
      {
        // Search engines index the published site only (T19c); previews say "stay away".
        name: 'seo-files',
        apply: 'build',
        generateBundle() {
          const published = context === 'production';
          this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(published, siteUrl) });
          if (published) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(siteUrl) });
        },
      },
      {
        // The security headers (src/lib/securityHeaders.ts): Netlify reads dist/_headers; the
        // inline start-up guard of index.html is allowed by the hash of what was built.
        name: 'security-headers',
        apply: 'build',
        enforce: 'post',
        generateBundle(_options, bundle) {
          const page = bundle['index.html'];
          const html = page && page.type === 'asset' ? String(page.source) : '';
          const hashes = inlineScripts(html).map((code) => `sha256-${createHash('sha256').update(code).digest('base64')}`);
          const headers = securityHeaders({
            supabaseUrl: viteEnv.VITE_SUPABASE_URL,
            sentryDsn: viteEnv.VITE_SENTRY_DSN,
            mapTileUrl: viteEnv.VITE_MAP_TILE_URL,
            turnstile: Boolean(viteEnv.VITE_TURNSTILE_SITE_KEY),
            scriptHashes: hashes,
          });
          this.emitFile({ type: 'asset', fileName: '_headers', source: headersFile(headers) });
        },
      },
      {
        // `vite preview` (the browser tests) sends the same headers as Netlify.
        name: 'security-headers-preview',
        configurePreviewServer(server) {
          let headers: [string, string][] = [];
          try {
            headers = parseHeadersFile(readFileSync(join(server.config.root, server.config.build.outDir, '_headers'), 'utf8'));
          } catch {
            // Built without them: nothing to send.
          }
          // As public/_redirects on Netlify (T46): `/` is the page drawn at build time, any other
          // address of the app gets the empty shell.
          const shell = existsSync(join(server.config.root, server.config.build.outDir, 'app.html'));
          server.middlewares.use((req, res, next) => {
            for (const [name, value] of headers) res.setHeader(name, value);
            const path = (req.url ?? '/').split('?')[0];
            if (shell && req.method === 'GET' && path !== '/' && path !== '/index.html' && !/\.\w+$/.test(path)) {
              req.url = '/app.html';
            }
            next();
          });
        },
      },
    ],
    resolve: {
      alias: { 'service-hub-jsx': fileURLToPath(new URL('./src/jsx', import.meta.url)) },
    },
    build: {
      // Older than Vite's default (Chrome 111): phones with an Android System WebView that is not
      // up to date (often Huawei, without Google Play) must still run the app (T20a). Only syntax is
      // lowered; the code avoids newer built-ins (Array.at, toSorted, structuredClone, ...).
      target: ['chrome80', 'edge80', 'firefox78', 'safari14'],
      // The start file holds React, the router, the Supabase client and both dictionaries (RO + EN);
      // each role's screens are loaded on their own after sign-in (src/app/App.tsx).
      chunkSizeWarningLimit: 800,
      // Written without the `sourceMappingURL` line and never published (SEC-03, audit 13 Nov 2026):
      // scripts/sourcemaps.mjs uploads them to Sentry when the build has its token (so Sentry still
      // turns a minified stack into file, line and function, T19), then deletes them from dist.
      sourcemap: 'hidden',
    },
    define: {
      __APP_CONTEXT__: JSON.stringify(context),
      // Netlify's COMMIT_REF: error reports name the exact version (T19).
      __APP_RELEASE__: JSON.stringify(process.env.COMMIT_REF ?? ''),
      __SITE_URL__: JSON.stringify(siteUrl),
    },
    test: {
      environment: 'jsdom',
      include: ['tests/unit/**/*.test.{ts,tsx}'],
    },
  };
});
