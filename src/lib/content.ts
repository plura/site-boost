/* Typed access to the content collections, shared by pages and components. */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { useUi, type Lang } from '../i18n/ui';

export type Project = CollectionEntry<'projects'>;
export type Person = CollectionEntry<'people'>;
type SectionData = CollectionEntry<'sections'>['data'];
export type SectionKind = SectionData['kind'];
export type Section<K extends SectionKind> = Omit<CollectionEntry<'sections'>, 'data'> & { data: Extract<SectionData, { kind: K }> };

/**
 * Site-wide settings (name, home SEO, contacts).
 * @returns The single site entry's data.
 * @throws When src/content/site/pt.yaml is missing.
 */
export async function getSite(): Promise<CollectionEntry<'site'>['data']> {
  const entry = await getEntry('site', 'site');
  if (!entry) throw new Error('src/content/site/pt.yaml is missing');
  return entry.data;
}

/**
 * One home page section, narrowed to its schema.
 * @param kind Section kind, which is also its file name.
 * @returns The section entry.
 * @throws When the file is missing or its `kind` does not match the file name.
 */
export async function getSection<K extends SectionKind>(kind: K): Promise<Section<K>> {
  const entry = await getEntry('sections', kind);
  if (!entry || entry.data.kind !== kind) throw new Error(`src/content/sections/${kind}/pt.md is missing or has the wrong kind`);
  return entry as Section<K>;
}

/**
 * Projects in display order.
 * @param featuredOnly Only the projects marked `featured`.
 * @returns Sorted project entries.
 */
export async function getProjects(featuredOnly = false): Promise<Project[]> {
  const all = await getCollection('projects', p => !featuredOnly || p.data.featured);
  return all.sort((a, b) => a.data.order - b.data.order);
}

/**
 * Partners in display order.
 * @returns Sorted people entries.
 */
export async function getPeople(): Promise<Person[]> {
  return (await getCollection('people')).sort((a, b) => a.data.order - b.data.order);
}

/**
 * Project page URL.
 * @param project Project entry.
 * @returns Root-relative URL with trailing slash.
 */
export const projectUrl = (project: Project): string => `/projectos/${project.id}/`;

/**
 * The facts line, e.g. "Habitação · Óbidos · Em obra".
 * @param project Project entry.
 * @param lang Language of the labels.
 * @returns The joined line.
 */
export function projectFacts(project: Project, lang?: Lang): string {
  const ui = useUi(lang);
  const { typology, location, status } = project.data;
  return [ui.typology[typology], location, ui.status[status]].join(' · ');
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
