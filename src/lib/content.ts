/* Typed, language-aware access to the content collections, shared by pages and components. */
import { getCollection, getEntry, render, type CollectionEntry } from 'astro:content';
import { defaultLang, useUi, type Lang } from '../i18n/ui';
import { localizeHref, projectPath } from '../i18n/routes';

type Base = 'projects' | 'people' | 'sections';
/* the translation collection of each base collection; a new language adds its own map here and in content.config.ts */
const TRANSLATIONS = { projects: 'projectsEn', people: 'peopleEn', sections: 'sectionsEn' } as const;
type Translation<C extends Base> = CollectionEntry<(typeof TRANSLATIONS)[C]>;

/** An entry in one language: pt data with the translation laid over it; `text` is the entry whose body is shown. */
export type Localized<C extends Base> = CollectionEntry<C> & { lang: Lang; text: CollectionEntry<C> | Translation<C> };
export type Project = Localized<'projects'>;
export type Person = Localized<'people'>;
type SectionData = CollectionEntry<'sections'>['data'];
export type SectionKind = SectionData['kind'];
export type Section<K extends SectionKind> = Omit<Localized<'sections'>, 'data'> & { data: Extract<SectionData, { kind: K }> };

const isPlainObject = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && Object.getPrototypeOf(x) === Object.prototype;

/**
 * Lays a translation over the original: objects merge key by key, lists item by item, values replace.
 * Whatever the translation leaves out keeps the original.
 * @param base Original data (pt).
 * @param over Translated data, a partial copy of the same shape.
 * @returns The merged data, typed as the original.
 */
function overlay<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base) && Array.isArray(over)) return base.map((item, i) => overlay(item, over[i])) as T;
  if (isPlainObject(base) && isPlainObject(over)) {
    const out: Record<string, unknown> = { ...base };
    for (const key of Object.keys(over)) out[key] = overlay(base[key], over[key]);
    return out as T;
  }
  return over as T;
}

/**
 * Rewrites internal links written in index.pt.md for the target language.
 * @param data Entry data.
 * @param lang Target language.
 * @returns The data with every `links[].href` localised.
 */
function localizeLinks<T>(data: T, lang: Lang): T {
  if (!isPlainObject(data) || !Array.isArray(data.links)) return data;
  const links = (data.links as { href: string | null }[]).map(l => ({ ...l, href: l.href && localizeHref(l.href, lang) }));
  return { ...data, links } as T;
}

/**
 * One entry in a language.
 * @param entry The pt entry.
 * @param collection Its collection.
 * @param lang Target language.
 * @returns The localised entry.
 */
async function localize<C extends Base>(entry: CollectionEntry<C>, collection: C, lang: Lang): Promise<Localized<C>> {
  // looked up in the collection, not with getEntry, which warns for every entry with no translation yet
  const tr =
    lang === defaultLang ? undefined : ((await getCollection(TRANSLATIONS[collection])).find(t => t.id === entry.id) as Translation<C> | undefined);
  const data = localizeLinks(overlay(entry.data, tr?.data), lang);
  // TS can't follow the generic through the spread; the shape is Localized<C> by construction
  return { ...entry, data, lang, text: tr?.body?.trim() ? tr : entry } as Localized<C>;
}

/**
 * Renders an entry's body in its language (the translation's, else the original's).
 * @param entry A localised entry.
 * @returns Astro's render result (`Content`).
 */
export const renderText = (entry: { text: CollectionEntry<Base | (typeof TRANSLATIONS)[Base]> }) => render(entry.text);

/**
 * Site-wide settings (name, home SEO, contacts).
 * @param lang Language.
 * @returns The site data in that language.
 * @throws When src/content/site/index.pt.yaml is missing.
 */
export async function getSite(lang: Lang = defaultLang): Promise<CollectionEntry<'site'>['data']> {
  const entry = await getEntry('site', 'site');
  if (!entry) throw new Error('src/content/site/index.pt.yaml is missing');
  const tr = lang === defaultLang ? undefined : await getEntry('siteEn', 'site');
  return overlay(entry.data, tr?.data);
}

/**
 * One home page section, narrowed to its schema.
 * @param kind Section kind, which is also its folder name.
 * @param lang Language.
 * @returns The section entry.
 * @throws When the file is missing or its `kind` does not match the folder name.
 */
export async function getSection<K extends SectionKind>(kind: K, lang: Lang = defaultLang): Promise<Section<K>> {
  const entry = await getEntry('sections', kind);
  if (!entry || entry.data.kind !== kind) throw new Error(`src/content/sections/${kind}/index.pt.md is missing or has the wrong kind`);
  return (await localize(entry, 'sections', lang)) as Section<K>;
}

/* the list's order of states within a year: built first, then on site, in planning, in design, competitions */
const STATUS_RANK: Record<CollectionEntry<'projects'>['data']['status'], number> = {
  concluido: 0,
  'em-obra': 1,
  'em-licenciamento': 2,
  'em-projecto': 3,
  concurso: 4
};

/**
 * Chronological order for the list: latest delivery first, then by state (completed before under construction
 * before planning…), then latest start; projects with no delivery year yet go last, newest start first.
 * @param a Project data.
 * @param b Project data.
 * @returns Sort comparison.
 */
const byDelivery = (a: CollectionEntry<'projects'>['data'], b: CollectionEntry<'projects'>['data']): number =>
  (b.end ?? -Infinity) - (a.end ?? -Infinity) ||
  STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
  (b.start ?? -Infinity) - (a.start ?? -Infinity) ||
  a.name.localeCompare(b.name, 'pt');

/**
 * Projects. Featured ones come in their `order` (cards on the home page and in the menu); all of them come in the
 * list's chronological order.
 * @param lang Language.
 * @param featuredOnly Only the projects marked `featured`, in `order`.
 * @returns Sorted project entries.
 */
export async function getProjects(lang: Lang = defaultLang, featuredOnly = false): Promise<Project[]> {
  const all = await getCollection('projects', p => !featuredOnly || p.data.featured);
  const sorted = featuredOnly
    ? all.sort((a, b) => (a.data.order ?? Infinity) - (b.data.order ?? Infinity) || byDelivery(a.data, b.data))
    : all.sort((a, b) => byDelivery(a.data, b.data));
  return Promise.all(sorted.map(p => localize(p, 'projects', lang)));
}

/**
 * Partners in display order.
 * @param lang Language.
 * @returns Sorted people entries.
 */
export async function getPeople(lang: Lang = defaultLang): Promise<Person[]> {
  const sorted = (await getCollection('people')).sort((a, b) => a.data.order - b.data.order);
  return Promise.all(sorted.map(p => localize(p, 'people', lang)));
}

/**
 * Project page URL in the project's language.
 * @param project Project entry.
 * @returns Root-relative URL with trailing slash.
 */
export const projectUrl = (project: Project): string => projectPath(project.id, project.lang);

/**
 * The facts line, e.g. "Habitação · Óbidos · Em obra".
 * @param project Project entry.
 * @returns The joined line, in the project's language.
 */
export function projectFacts(project: Project): string {
  const ui = useUi(project.lang);
  const { typology, location } = project.data;
  return [ui.typology[typology], location, projectStatus(project)].join(' · ');
}

/**
 * The state, with a competition's placing: "Concurso, 3.º lugar".
 * @param project Project entry.
 * @returns The state in the project's language.
 */
export function projectStatus(project: Project): string {
  const { status, result } = project.data;
  return [useUi(project.lang).status[status], result].filter(Boolean).join(', ');
}

/**
 * The years: "2019–2025", "2022" (started and delivered the same year), "Desde 2021" (no delivery yet), or empty.
 * @param project Project entry.
 * @returns The years in the project's language.
 */
export function projectYears(project: Project): string {
  const { start, end } = project.data;
  if (end === undefined) return start === undefined ? '' : useUi(project.lang).projects.since.replace('{year}', String(start));
  return start === undefined || start === end ? String(end) : `${start}–${end}`;
}

/**
 * Meta description: the project's own, else its lead cut to whole sentences (or words) within `max` characters.
 * @param project Project entry.
 * @param max Maximum length.
 * @returns Description text.
 */
export function projectDescription(project: Project, max = 160): string {
  const { description, lead } = project.data;
  if (description) return description;
  if (lead.length <= max) return lead;
  const cut = lead.slice(0, max);
  const sentence = cut.lastIndexOf('. ');
  if (sentence > max / 2) return cut.slice(0, sentence + 1);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}

/**
 * Splits plain text into paragraphs on blank lines.
 * @param text Text with paragraphs separated by blank lines.
 * @returns Non-empty paragraphs.
 */
export const paragraphs = (text: string): string[] => text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * HTML for a plain-text field that may hold markdown links (`[label](https://...)`); the rest is escaped.
 * Markdown bodies don't need this: the markdown processor renders their links.
 * @param text Plain text with optional links.
 * @returns Escaped HTML; links to other sites open in a new tab.
 */
export const inlineLinks = (text: string): string => {
  let html = '';
  let last = 0;
  for (const { 0: whole, 1: label, 2: href, index } of text.matchAll(LINK)) {
    const external = /^https?:/.test(href!) ? ' target="_blank" rel="noopener noreferrer"' : '';
    html += `${escapeHtml(text.slice(last, index))}<a href="${escapeHtml(href!)}"${external}>${escapeHtml(label!)}</a>`;
    last = index + whole.length;
  }
  return html + escapeHtml(text.slice(last));
};
