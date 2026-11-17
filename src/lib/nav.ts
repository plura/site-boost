/* Navigation to the home page sections; labels come from the section titles, anchors from i18n/routes.ts. */
import { useUi, type Lang } from '../i18n/ui';
import { anchorHref, type AnchorKey } from '../i18n/routes';
import { getSection } from './content';

export interface NavLink {
  label: string;
  href: string;
}

/**
 * Every navigation link, labelled with its section title.
 * @param lang Language.
 * @returns One link per home page section.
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
    projects: link('projects', useUi(lang).projects.heading),
    studio: link('studio', studio.data.title),
    method: link('method', method.data.title),
    areas: link('areas', areas.data.title),
    contact: link('contact', contact.data.title)
  };
}
