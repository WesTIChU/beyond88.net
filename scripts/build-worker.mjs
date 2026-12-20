import {readdir,readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,relative,extname} from 'node:path';
import sharp from 'sharp';

const dir='dist';
const assets={};
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'};
async function walk(path){
  for(const item of await readdir(path,{withFileTypes:true})){
    const file=join(path,item.name);
    if(item.name.startsWith('.')||item.name==='server')continue;
    if(item.isDirectory()){await walk(file);continue}
    const key='/'+relative(dir,file).replaceAll('\\','/');
    let bytes=await readFile(file),type=mime[extname(file)]||'application/octet-stream';
    // Optimise delivery only; preserve the original image files in the Astro project.
    if(type==='image/png'&&bytes.length>400000){bytes=await sharp(bytes).webp({quality:88}).toBuffer();type='image/webp'}
    assets[key]=[type,bytes.toString('base64')];
  }
}
await walk(dir);
await mkdir('dist/server',{recursive:true});
const api=await readFile('worker/guestbook.mjs','utf8');
await writeFile('dist/server/index.js',api+'\nconst assets='+JSON.stringify(assets)+';\n'+
`export default {async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/guestbook')return guestbook(request,env);
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  let key=url.pathname;
  if(key.endsWith('/'))key+='index.html';
  if(!Object.hasOwn(assets,key)&&Object.hasOwn(assets,key+'/index.html'))return Response.redirect(new URL(url.pathname+'/'+url.search,url),308);
  if(!Object.hasOwn(assets,key))return new Response('Not found',{status:404});
  const [type,data]=assets[key];
  return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{headers:{'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':key.startsWith('/_astro/')?'public, max-age=31536000, immutable':'no-cache'}});
}};`);
