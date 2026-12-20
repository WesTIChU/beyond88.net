import {getCollection,getEntry} from 'astro:content';

export const pageHref = (id:string) => id==='index' ? '/' : '/'+id+'/';
export const allPages = () => getCollection('pages');
export async function pageById(id:string) {
  const page = await getEntry('pages',id);
  if (!page) throw new Error('Missing page Markdown: '+id);
  return page;
}
export async function siteSettings(){
  const site=await getEntry('site','settings');
  if(!site) throw new Error('Missing site/settings.md');
  return site.data;
}
export async function navigation(){
  return (await allPages()).filter(page=>page.data.navLabel && page.data.navOrder!==undefined)
    .sort((a,b)=>a.data.navOrder!-b.data.navOrder!)
    .map(page=>({label:page.data.navLabel!,href:pageHref(page.id)}));
}
