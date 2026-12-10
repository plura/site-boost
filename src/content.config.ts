import { defineCollection } from 'astro:content';
import type { SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { STATUSES, TYPOLOGIES, YEAR_MAX, YEAR_MIN } from './lib/vocabulary';

type Image = SchemaContext['image'];

/* One folder per entry, one file per language, named index.<lang>.md as Sveltia CMS writes them. index.pt.md holds
   every field; index.en.md (its own collection, *En) holds only what is translated, and lib/content.ts falls back to pt
   for the rest. The folder name is the entry's id and its URL slug; a project's photos sit in its folder. */
const entries = (collection: string, lang = 'pt') =>
  glob({ pattern: `*/index.${lang}.md`, base: `./src/content/${collection}`, generateId: ({ entry }) => entry.split('/')[0]! });

/* a photograph: alt text is required everywhere; credit is optional until the studio confirms them */
const photo = (image: Image) =>
  z.object({
    src: image(),
    alt: z.string().min(1),
    credit: z.string().optional()
  });

/* href null, empty or missing (a CMS form saves an empty field) = destination not decided yet: rendered with the
   dotted "provisional" marker, not clickable */
const link = z.object({
  label: z.string(),
  href: z
    .string()
    .nullish()
    .transform(href => href || null)
});

/* a project's start or delivery year */
const year = z.number().int().min(YEAR_MIN).max(YEAR_MAX);

/* a statement set on several lines, one block per line */
const lines = z.array(z.string()).min(1);

const site = defineCollection({
  loader: glob({ pattern: 'site/index.pt.yaml', base: './src/content', generateId: () => 'site' }),
  schema: z.object({
    name: z.string(),
    seo: z.object({ title: z.string(), description: z.string() }),
    /* mapUrl: the address links to it (contact card and footer) */
    contact: z.object({ email: z.email(), phone: z.string(), address: z.string(), mapUrl: z.url().optional() }),
    /* studio profiles: footer links and the structured data's sameAs */
    social: z.array(z.object({ label: z.string(), href: z.url() })).default([])
  })
});

/* body = paragraphs after the lead. Every project has a page and a line in the list (/projectos/); the featured ones
   are also cards on the home page and in the menu, in `order`, and need a title for the card. start/end are years;
   no end = still under way. result: a competition's placing ("3.º lugar"). */
const projects = defineCollection({
  loader: entries('projects'),
  schema: ({ image }) =>
    z
      .object({
        name: z.string(),
        title: z.string().optional(),
        typology: z.enum(TYPOLOGIES),
        location: z.string(),
        status: z.enum(STATUSES),
        result: z.string().optional(),
        start: year.optional(),
        end: year.optional(),
        featured: z.boolean().default(false),
        order: z.number().int().optional(),
        cover: photo(image),
        gallery: z.array(photo(image)).default([]),
        credits: z.string().optional(),
        lead: z.string(),
        description: z.string().optional()
      })
      .refine(p => !p.featured || p.title, { message: 'a featured project needs a title (its card shows it)', path: ['title'] })
      .refine(p => p.start === undefined || p.end === undefined || p.end >= p.start, { message: 'delivery before start', path: ['end'] })
});

/* body = biography paragraphs */
const people = defineCollection({
  loader: entries('people'),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    order: z.number().int(),
    links: z.array(link).default([])
  })
});

/* one folder per home page section; `kind` picks the schema. body = paragraphs where the section has any */
const sections = defineCollection({
  loader: entries('sections'),
  schema: ({ image }) =>
    z.discriminatedUnion('kind', [
      z.object({
        kind: z.literal('opening'),
        titleLines: lines,
        motto: z.string(),
        images: z.array(photo(image)).min(1),
        links: z.array(link)
      }),
      z.object({
        kind: z.literal('studio'),
        title: z.string(),
        headingLines: lines,
        lead: z.string(),
        images: z.array(photo(image)).length(2)
      }),
      z.object({
        kind: z.literal('team'),
        title: z.string(),
        images: z.array(photo(image)).min(4)
      }),
      z.object({
        kind: z.literal('method'),
        title: z.string(),
        headingLines: lines,
        lead: z.string(),
        image: photo(image).optional()
      }),
      z.object({
        kind: z.literal('areas'),
        title: z.string(),
        items: z.array(z.object({ title: z.string(), text: z.string() })).min(1)
      }),
      z.object({
        kind: z.literal('contact'),
        title: z.string(),
        lead: z.string(),
        image: photo(image)
      }),
      /* not a home section: the heading, introduction and search-engine description of the list page */
      z.object({
        kind: z.literal('projects'),
        title: z.string(),
        lead: z.string().optional(),
        description: z.string().optional()
      })
    ])
});

/* ------------------------------------------------------------------ translations (index.en.md / index.en.yaml)
   Only translatable fields; strict, so a non-translatable field (typology, order, a photo's src) is an error rather
   than silently ignored. Lists line up with the index.pt.md lists item by item. */
const photoText = z.strictObject({ alt: z.string().min(1).optional(), credit: z.string().optional() });
const linkText = z.strictObject({ label: z.string().optional() });

const siteEn = defineCollection({
  loader: glob({ pattern: 'site/index.en.yaml', base: './src/content', generateId: () => 'site' }),
  schema: z.strictObject({
    name: z.string().optional(),
    seo: z.strictObject({ title: z.string().optional(), description: z.string().optional() }).optional()
  })
});

const projectsEn = defineCollection({
  loader: entries('projects', 'en'),
  schema: z.strictObject({
    name: z.string().optional(),
    title: z.string().optional(),
    location: z.string().optional(),
    result: z.string().optional(),
    cover: photoText.optional(),
    gallery: z.array(photoText).optional(),
    credits: z.string().optional(),
    lead: z.string().optional(),
    description: z.string().optional()
  })
});

const peopleEn = defineCollection({
  loader: entries('people', 'en'),
  schema: z.strictObject({
    name: z.string().optional(),
    role: z.string().optional(),
    links: z.array(linkText).optional()
  })
});

const sectionsEn = defineCollection({
  loader: entries('sections', 'en'),
  schema: z.strictObject({
    title: z.string().optional(),
    titleLines: lines.optional(),
    headingLines: lines.optional(),
    motto: z.string().optional(),
    lead: z.string().optional(),
    description: z.string().optional(),
    image: photoText.optional(),
    images: z.array(photoText).optional(),
    links: z.array(linkText).optional(),
    items: z.array(z.strictObject({ title: z.string().optional(), text: z.string().optional() })).optional()
  })
});

export const collections = { site, projects, people, sections, siteEn, projectsEn, peopleEn, sectionsEn };
