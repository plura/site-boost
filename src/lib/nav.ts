/* Home page anchors and the navigation built from them; labels come from the section titles. */
import { useUi, type Lang } from '../i18n/ui';
import { getSection } from './content';

export const ANCHORS = {
  projects: 'projectos',
  studio: 'estudio',
  method: 'metodo',
  areas: 'areas-de-trabalho',
  contact: 'contacto'
} as const;

export type NavKey = keyof typeof ANCHORS;
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Link to a home page section.
 * @param key Section key.
 * @returns Root-relative URL with the anchor.
 */
export const anchorHref = (key: NavKey): string => `/#${ANCHORS[key]}`;

/**
 * Every navigation link, labelled with its section title.
 * @param lang Language of the interface strings.
 * @returns One link per home page section.
 */
export async function getNav(lang?: Lang): Promise<Record<NavKey, NavLink>> {
  const [studio, method, areas, contact] = await Promise.all([
    getSection('studio'),
    getSection('method'),
    getSection('areas'),
    getSection('contact')
  ]);
  const link = (key: NavKey, label: string): NavLink => ({ label, href: anchorHref(key) });
  return {
    projects: link('projects', useUi(lang).projects.heading),
    studio: link('studio', studio.data.title),
    method: link('method', method.data.title),
    areas: link('areas', areas.data.title),
    contact: link('contact', contact.data.title)
  };
}

