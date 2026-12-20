const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const clean=(value)=>typeof value==='string'?value.trim():'';
export async function guestbook(request,env){
  if(!env.DB)return json({error:'Guestbook storage is not configured.'},503);
  try{
    const url=new URL(request.url);
    if(request.method==='GET'){
      const before=url.searchParams.get('before');
      if(before&&!/^[1-9]\d{0,14}$/.test(before))return json({error:'Invalid page.'},400);
       const stmt=before?env.DB.prepare("SELECT id,name,location,website,message,created_at FROM guestbook WHERE status = 'approved' AND id < ? ORDER BY id DESC LIMIT 21").bind(Number(before)):env.DB.prepare("SELECT id,name,location,website,message,created_at FROM guestbook WHERE status = 'approved' ORDER BY id DESC LIMIT 21");
      const {results}=await stmt.all();
      return json({entries:results.slice(0,20),more:results.length>20});
    }
    if(request.method==='POST'){
      if(request.headers.get('origin')!==url.origin)return json({error:'Invalid request origin.'},403);
      if(!(request.headers.get('content-type')||'').startsWith('application/json'))return json({error:'Invalid content type.'},415);
      if(Number(request.headers.get('content-length')||0)>8192)return json({error:'Message too large.'},413);
      const raw=await request.text();
      if(raw.length>8192)return json({error:'Message too large.'},413);
      let body;try{body=JSON.parse(raw)}catch{return json({error:'Invalid message.'},400)}
      if(!body||typeof body!=='object'||clean(body.fax))return json({error:'Invalid submission.'},400);
      const name=clean(body.name),location=clean(body.location),message=clean(body.message),website=clean(body.website);
      if(!name||name.length>60||location.length>80||website.length>250||!message||message.length>1000)return json({error:'Please check the field lengths.'},400);
      if(website){try{const w=new URL(website);if(!['http:','https:'].includes(w.protocol)||w.username||w.password)throw Error();}catch{return json({error:'Enter a valid website address.'},400)}}
      const now=new Date();
       const result=await env.DB.prepare("INSERT INTO guestbook (name,location,website,message,created_at,status) SELECT ?,?,?,?,?,'pending' WHERE NOT EXISTS (SELECT 1 FROM guestbook WHERE lower(name)=lower(?) AND created_at>?)").bind(name,location,website,message,now.toISOString(),name,new Date(+now-30000).toISOString()).run();
       if(!result.meta?.changes)return json({error:'Please wait a moment before signing again.'},429);
       return json({ok:true,message:'Thanks for signing my guestbook. Your message is awaiting approval.'},201);
    }
    if(request.method==='DELETE'){
      const secret=env.GUESTBOOK_ADMIN_KEY;
      if(!secret||request.headers.get('Authorization')!=='Bearer '+secret)return json({error:'Not authorised.'},403);
      const id=url.searchParams.get('id');if(!id||!/^[1-9]\d{0,14}$/.test(id))return json({error:'Invalid ID.'},400);
      await env.DB.prepare('DELETE FROM guestbook WHERE id=?').bind(Number(id)).run();
      return json({ok:true});
    }
    return json({error:'Method not allowed.'},405);
  }catch(e){console.error('Guestbook error',e);return json({error:'The guestbook is temporarily unavailable.'},503)}
}
