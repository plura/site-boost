/* Every page with its other-language versions (project slugs differ per language, so pairs are built here). */
import type { APIRoute } from 'astro';
import { getProjects } from '../lib/content';
import { alternates, homeUrl, projectPath, projectsPath } from '../i18n/routes';
import { useUi, type Lang } from '../i18n/ui';

/**
 * Builds /sitemap.xml at build time.
 * @param context Endpoint context; only `site` is used.
 * @returns The XML sitemap.
 */
export const GET: APIRoute = async ({ site }) => {
  const absolute = (path: string): string => new URL(path, site).href;
  const pages = [alternates(homeUrl), alternates(projectsPath), ...(await getProjects('pt')).map(p => alternates(l => projectPath(p.id, l)))];
  const urls = pages.flatMap(versions => {
    const links = (Object.entries(versions) as [Lang, string][])
      .map(([l, path]) => `    <xhtml:link rel="alternate" hreflang="${useUi(l).meta.htmlLang}" href="${absolute(path)}"/>`)
      .join('\n');
    return Object.values(versions).map(path => `  <url>\n    <loc>${absolute(path)}</loc>\n${links}\n  </url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
