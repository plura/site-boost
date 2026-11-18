/* Crawling stays open even while noindex is on: a blocked page can't be read, so its noindex would go unseen. */
import type { APIRoute } from 'astro';
import { ROBOTS_NOINDEX } from 'astro:env/server';

/**
 * Builds /robots.txt at build time; the sitemap is announced only once the site may be indexed.
 * @param context Endpoint context; only `site` is used.
 * @returns The robots file.
 */
export const GET: APIRoute = ({ site }) => {
  const lines = ['User-agent: *', 'Allow: /'];
  if (!ROBOTS_NOINDEX) lines.push('', `Sitemap: ${new URL('/sitemap.xml', site).href}`);
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
