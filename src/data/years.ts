import {getCollection} from 'astro:content';
import {allEntries} from './entries';
export async function capsuleYears(){
  const panels=await getCollection('sidebar');
  const configured=panels.filter(p=>p.data.type==='years').flatMap(p=>p.data.years);
  return [...new Set([...configured,...(await allEntries()).map(e=>e.data.era)])].sort((a,b)=>a-b);
}
