const json=(value,status=200)=>new Response(JSON.stringify(value),{
  status,
  headers:{
    'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff'
  }
});

const readTotal=async db=>{
  const row=await db.prepare('SELECT total FROM visitor_counter WHERE id=1').first();
  return Number(row?.total ?? 0);
};

export async function visits(request,env){
  if(!env.DB)return json({error:'Visit storage is not configured.'},503);
  const url=new URL(request.url);
  if(!['GET','POST'].includes(request.method))return json({error:'Method not allowed.'},405);
  if(request.method==='POST'&&request.headers.get('origin')!==url.origin)return json({error:'Invalid request origin.'},403);
  try{
    if(request.method==='POST'){
      await env.DB.prepare(
        'INSERT INTO visitor_counter (id,total) VALUES (1,1) ON CONFLICT(id) DO UPDATE SET total=visitor_counter.total+1'
      ).run();
    }
    return json({count:await readTotal(env.DB)});
  }catch(e){
    console.error('Visit counter error',e);
    return json({error:'The visit counter is temporarily unavailable.'},503);
  }
}
