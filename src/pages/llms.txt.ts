/* A plain summary of the site for AI tools and answer engines (llmstxt.org): who the studio is and one line per
   project, in both languages. Built from the same content as the pages, so it never drifts from them. */
import type { APIRoute } from 'astro';
import { getProjects, getSite, projectFacts } from '../lib/content';
import { homeUrl, projectPath, projectsPath } from '../i18n/routes';
import { languages, type Lang } from '../i18n/ui';

const HEADINGS: Record<Lang, { projects: string; home: string; list: string }> = {
  pt: { projects: 'Projectos', home: 'Página inicial', list: 'Lista de todos os projectos' },
  en: { projects: 'Projects (English)', home: 'Home page (English)', list: 'List of every project (English)' }
};

/**
 * Builds /llms.txt at build time.
 * @param context Endpoint context; only `site` is used.
 * @returns The summary as markdown text.
 */
export const GET: APIRoute = async ({ site }) => {
  const absolute = (path: string): string => new URL(path, site).href;
  const pt = await getSite('pt');
  const lines = [
    `# ${pt.name}`,
    '',
    `> ${pt.seo.description}`,
    '',
    `- ${HEADINGS.pt.home}: ${absolute(homeUrl('pt'))}`,
    `- E-mail: ${pt.contact.email}`,
    `- Telefone: ${pt.contact.phone}`,
    `- Morada: ${pt.contact.address}`,
    ...pt.social.map(profile => `- ${profile.label}: ${profile.href}`)
  ];
  for (const lang of Object.keys(languages) as Lang[]) {
    const projects = await getProjects(lang);
    lines.push('', `## ${HEADINGS[lang].projects}`, '');
    if (lang !== 'pt') lines.push(`- [${HEADINGS[lang].home}](${absolute(homeUrl(lang))})`);
    lines.push(`- [${HEADINGS[lang].list}](${absolute(projectsPath(lang))})`);
    for (const project of projects) {
      const url = absolute(projectPath(project.id, lang));
      // the search description if there is one, else the whole lead: no length limit here
      const summary = project.data.description ?? project.data.lead;
      lines.push(`- [${project.data.name}](${url}): ${projectFacts(project)}. ${summary}`);
    }
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
