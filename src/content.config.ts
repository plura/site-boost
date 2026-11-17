import { defineCollection } from 'astro:content';
import type { SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { STATUSES, TYPOLOGIES } from './lib/vocabulary';

type Image = SchemaContext['image'];

/* One folder per entry, one file per language: pt.md now, en.md beside it later (translated fields only, the rest
   falls back to pt). The folder name is the entry's id and its URL slug; a project's photos sit in its folder. */
const entries = (collection: string) =>
  glob({ pattern: '*/pt.md', base: `./src/content/${collection}`, generateId: ({ entry }) => entry.split('/')[0]! });

/* a photograph: alt text is required everywhere; credit is optional until the studio confirms them */
const photo = (image: Image) =>
  z.object({
    src: image(),
    alt: z.string().min(1),
    credit: z.string().optional()
  });

/* href null = destination not decided yet: rendered with the dotted "provisional" marker, not clickable */
const link = z.object({
  label: z.string(),
  href: z.string().nullable()
});

/* a statement set on several lines, one block per line */
const lines = z.array(z.string()).min(1);

const site = defineCollection({
  loader: glob({ pattern: 'site/pt.yaml', base: './src/content', generateId: () => 'site' }),
  schema: z.object({
    name: z.string(),
    seo: z.object({ title: z.string(), description: z.string() }),
    contact: z.object({ email: z.email(), phone: z.string(), address: z.string() })
  })
});

/* body = paragraphs after the lead */
const projects = defineCollection({
  loader: entries('projects'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      title: z.string(),
      typology: z.enum(TYPOLOGIES),
      location: z.string(),
      status: z.enum(STATUSES),
      featured: z.boolean().default(false),
      order: z.number().int(),
      cover: photo(image),
      gallery: z.array(photo(image)).default([]),
      credits: z.string().optional(),
      lead: z.string(),
      description: z.string().optional()
    })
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
        image: photo(image)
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
      })
    ])
});

export const collections = { site, projects, people, sections };
