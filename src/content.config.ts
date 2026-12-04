import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      cardRole: z.string(),
      meta: z.string(),                       // card meta line, e.g. "UE5 · C++ · 2023"
      status: z.enum(['alpha', 'shipped', 'school', 'ongoing', 'shelved']),
      statusDetail: z.string().optional(),    // overrides the status label in the facts box
      order: z.number(),
      featured: z.boolean().default(false),
      page: z.boolean().default(true),
      externalUrl: z.string().url().optional(), // where the card links when page is false
      role: z.string(),
      team: z.string(),
      timeline: z.string(),
      tech: z.array(z.string()).default([]),
      platform: z.string(),
      scope: z.string().optional(),
      builtWith: z.string().optional(),
      hero: z.discriminatedUnion('type', [
        z.object({ type: z.literal('image'), src: image(), alt: z.string(), caption: z.string().optional() }),
        z.object({ type: z.literal('youtube'), id: z.string(), title: z.string() }),
        z.object({ type: z.literal('video'), src: z.string(), poster: z.string(), caption: z.string().optional() }),
      ]),
      thumb: image(),
      thumbAlt: z.string(),
      links: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
    }).refine((d) => d.page || d.externalUrl, { message: 'Projects without a page need externalUrl' }),
});

export const collections = { projects };
