/* Addresses per language: home, project pages and the home page section anchors. */
import { defaultLang, languages, type Lang } from './ui';

export const ANCHORS = {
  pt: { projects: 'projectos', studio: 'estudio', method: 'metodo', areas: 'areas-de-trabalho', contact: 'contacto' },
  en: { projects: 'projects', studio: 'studio', method: 'method', areas: 'areas-of-work', contact: 'contact' }
} as const satisfies Record<Lang, Record<string, string>>;

export type AnchorKey = keyof (typeof ANCHORS)['pt'];

const PROJECTS_PATH: Record<Lang, string> = { pt: 'projectos', en: 'projects' };

/**
 * Home page URL.
 * @param lang Language.
 * @returns '/' or '/en/'.
 */
export const homeUrl = (lang: Lang): string => (lang === defaultLang ? '/' : `/${lang}/`);

/**
 * Project page URL.
 * @param slug Project slug (its folder name).
 * @param lang Language.
 * @returns Root-relative URL with trailing slash.
 */
export const projectPath = (slug: string, lang: Lang): string => `${homeUrl(lang)}${PROJECTS_PATH[lang]}/${slug}/`;

/**
 * The list of every project.
 * @param lang Language.
 * @returns '/projectos/' or '/en/projects/'.
 */
export const projectsPath = (lang: Lang): string => `${homeUrl(lang)}${PROJECTS_PATH[lang]}/`;

/**
 * Link to a home page section.
 * @param key Section key.
 * @param lang Language.
 * @returns Home URL with the section anchor.
 */
export const anchorHref = (key: AnchorKey, lang: Lang): string => `${homeUrl(lang)}#${ANCHORS[lang][key]}`;

/**
 * Rewrites a link written in the Portuguese content ('/#contacto', '/projectos/x/') for another language.
 * External, mailto and unknown links pass through.
 * @param href Link as written in index.pt.md.
 * @param lang Target language.
 * @returns The same destination in that language.
 */
export function localizeHref(href: string, lang: Lang): string {
  if (lang === defaultLang) return href;
  const anchor = href.match(/^\/#(.+)$/);
  if (anchor) {
    const key = (Object.keys(ANCHORS.pt) as AnchorKey[]).find(k => ANCHORS.pt[k] === anchor[1]);
    return key ? anchorHref(key, lang) : href;
  }
  if (href === `/${PROJECTS_PATH.pt}/`) return projectsPath(lang);
  const project = href.match(new RegExp(`^/${PROJECTS_PATH.pt}/([\\w-]+)/?$`));
  if (project) return projectPath(project[1]!, lang);
  return href === '/' ? homeUrl(lang) : href;
}

/**
 * Every language version of a page, for hreflang links.
 * @param path Builds the page's path in a language.
 * @returns Language → root-relative path.
 */
export const alternates = (path: (lang: Lang) => string): Record<Lang, string> =>
  Object.fromEntries((Object.keys(languages) as Lang[]).map(l => [l, path(l)])) as Record<Lang, string>;
