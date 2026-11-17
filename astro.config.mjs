// @ts-check
import { defineConfig, envField } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { loadEnv } from 'vite';

// The config can't read astro:env, so SITE_URL is loaded here. CF_PAGES_URL is set by Cloudflare Pages builds.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const site = env.SITE_URL || process.env.CF_PAGES_URL || 'http://localhost:4321';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // the text is the client's, character for character: no automatic curly quotes or dashes
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
  env: {
    schema: {
      ROBOTS_NOINDEX: envField.boolean({ context: 'server', access: 'public', default: true })
    }
  }
});
