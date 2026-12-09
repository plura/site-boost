/* Navigation: Projects goes to the list of every project; the rest to the home page sections. Labels come from the
   section titles, addresses from i18n/routes.ts. */
import { useUi, type Lang } from '../i18n/ui';
import { anchorHref, projectsPath, type AnchorKey } from '../i18n/routes';
import { getSection } from './content';

export interface NavLink {
  label: string;
  href: string;
}

/**
 * Every navigation link, labelled with its section title.
 * @param lang Language.
 * @returns The list of projects and one link per home page section.
 */
export async function getNav(lang: Lang): Promise<Record<AnchorKey, NavLink>> {
  const [studio, method, areas, contact] = await Promise.all([
    getSection('studio', lang),
    getSection('method', lang),
    getSection('areas', lang),
    getSection('contact', lang)
  ]);
  const link = (key: AnchorKey, label: string): NavLink => ({ label, href: anchorHref(key, lang) });
  return {
    projects: { label: useUi(lang).projects.heading, href: projectsPath(lang) },
    studio: link('studio', studio.data.title),
    method: link('method', method.data.title),
    areas: link('areas', areas.data.title),
    contact: link('contact', contact.data.title)
  };
}
