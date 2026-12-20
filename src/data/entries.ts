import { getCollection } from 'astro:content';
export const allEntries = async () =>
  (await getCollection('journal', ({data}) => !data.draft))
    .sort((a,b)=> b.data.date.getTime()-a.data.date.getTime() || a.id.localeCompare(b.id));
