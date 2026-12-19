// @ts-check
import { defineConfig, envField } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { loadEnv } from 'vite';

// The config can't read astro:env, so SITE_URL is loaded here (a Cloudflare build variable in production).
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const site = env.SITE_URL || 'http://localhost:4321';

/* links to other sites in markdown text open in a new tab, like TextLink and inlineLinks() */
/** @type {import('satteri').HastPluginDefinition} */
const externalLinks = {
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      const href = node.properties?.href;
      if (typeof href !== 'string' || !/^https?:/.test(href)) return;
      ctx.setProperty(node, 'target', '_blank');
      ctx.setProperty(node, 'rel', 'noopener noreferrer');
    }
  }
};

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // the text is the client's, character for character: no automatic curly quotes or dashes
  markdown: { processor: satteri({ hastPlugins: [externalLinks], features: { smartPunctuation: false } }) },
  // Portuguese at the root, English under /en/; components read the page's language from Astro.currentLocale
  i18n: { locales: ['pt', 'en'], defaultLocale: 'pt', routing: { prefixDefaultLocale: false } },
  env: {
    schema: {
      ROBOTS_NOINDEX: envField.boolean({ context: 'server', access: 'public', default: true }),
      // Cloudflare Web Analytics site token; unset (previews, local) leaves the beacon out
      CF_ANALYTICS_TOKEN: envField.string({ context: 'client', access: 'public', optional: true }),
      // contact form; the default is Cloudflare's test key, which always passes (pairs with the test secret)
      TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public', default: '1x00000000000000000000AA' })
    }
  }
});
