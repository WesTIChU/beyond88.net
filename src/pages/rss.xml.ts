import rss from '@astrojs/rss';
import {allEntries} from '../data/entries';
import type {APIRoute} from 'astro';

export const GET: APIRoute = async context => {
  const entries = await allEntries();
  return rss({
    title: 'Beyond 88 Journal',
    description: 'Personal journal entries about memories, old technology, films, games and the internet.',
    site: context.site!,
    customData: '<language>en-gb</language>',
    items: entries.map(entry => ({
      title: entry.data.title,
      description: entry.data.summary,
      pubDate: entry.data.date,
      link: `/journal/${entry.id}/`,
      categories: [entry.data.topic, ...entry.data.tags]
    }))
  });
};
