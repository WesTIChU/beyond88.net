import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const journal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/journal' }),
  schema: z.object({
    title: z.string().min(1),
    date: z.coerce.date(),
    summary: z.string(),
    topic: z.string().default('Journal'),
    era: z.number().int().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    gallery: z.array(z.string()).default([]),
    gallery1: z.string().optional(),
    gallery2: z.string().optional(),
    galleryAlt1: z.string().optional(),
    galleryAlt2: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    sample: z.boolean().default(false),
  }).transform(data=>({ ...data, era:data.era ?? data.date.getUTCFullYear() }))
});

const pages = defineCollection({
  loader: glob({pattern:'**/*.md',base:'./src/content/pages'}),
  schema: z.object({
    title:z.string().min(1),
    heading:z.string().optional(),
    description:z.string().optional(),
    navLabel:z.string().optional(),
    navOrder:z.number().optional(),
    layout:z.enum(['page','entries','timeline','guestbook']).default('page'),
    topic:z.string().optional(),
    bodyPosition:z.enum(['before','after']).default('before'),
    emptyMessage:z.string().optional(),
    yearHeading:z.string().optional(),
    sampleNote:z.string().optional(),
    pageSize:z.number().int().min(1).max(100).default(6),
  })
});
const sidebar = defineCollection({
  loader: glob({pattern:'**/*.md',base:'./src/content/sidebar'}),
  schema:z.object({
    title:z.string(),
    order:z.number(),
    type:z.enum(['text','interests','years']).default('text'),
    years:z.array(z.number().int()).default([])
  })
});
const site = defineCollection({
  loader:glob({pattern:'*.md',base:'./src/content/site'}),
  schema:z.object({
    title:z.string(),
    tagline:z.array(z.string()),
    description:z.string(),
    established:z.number().int(),
    copyrightName:z.string(),
    backToTop:z.string().default('Back to top')
  })
});
export const collections = { journal, pages, sidebar, site };
