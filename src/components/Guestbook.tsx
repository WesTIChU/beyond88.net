import {useEffect,useState} from 'preact/hooks';

type Entry = {id:number; name:string; location:string; website:string; message:string; created_at:string};
export default function Guestbook(){
  const [entries,setEntries]=useState<Entry[]>([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState('');
  const [error,setError]=useState('');
  const [more,setMore]=useState(false);
  async function load(before?:number){
    setLoading(true);
    try{
      const res=await fetch('/api/guestbook'+(before?'?before='+before:''));
      if(!res.ok)throw Error('The guestbook could not be loaded. Please try again.');
      const data=await res.json();
      setEntries(old=>before?[...old,...data.entries]:data.entries);
      setMore(data.more);
    }catch(e){setError((e as Error).message)}finally{setLoading(false)}
  }
  useEffect(()=>{load()},[]);
  async function submit(e:Event){
    e.preventDefault();
    const form=e.currentTarget as HTMLFormElement;
    setBusy(true);setStatus('');setError('');
    try{
      const res=await fetch('/api/guestbook',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
      const data=await res.json();
      if(!res.ok)throw Error(data.error||'Could not sign the guestbook.');
       form.reset();setStatus(data.message||'Thanks for signing my guestbook. Your message is awaiting approval.');await load();
    }catch(e){setError((e as Error).message)}finally{setBusy(false)}
  }
  return <div class="guestbook">
    <form onSubmit={submit}>
      <h2>Sign the guestbook</h2>
      <div class="gb-fields">
        <label>Name <input name="name" required maxLength={60} autoComplete="nickname"/></label>
        <label>Location (optional) <input name="location" maxLength={80}/></label>
      </div>
      <label>Website (optional) <input name="website" type="url" maxLength={250} placeholder="https://"/></label>
      <label>Message <textarea name="message" required maxLength={1000} rows={4}/></label>
      <div class="gb-trap" aria-hidden="true"><label>Leave blank<input name="fax" tabIndex={-1} autoComplete="off"/></label></div>
      <p class="gb-note">Your name and message will be visible to visitors. Please don't include private information.</p>
      <button type="submit" disabled={busy}>{busy?'Signing…':'Sign guestbook'}</button>
      {status&&<p class="gb-status" role="status">{status}</p>}
      {error&&<p class="gb-error" role="alert">{error}</p>}
    </form>
    <h2>Guestbook entries</h2>
    {entries.map(entry=><article class="gb-entry" key={entry.id}>
      <strong>{entry.name}</strong>{entry.location&&<span> · {entry.location}</span>}
      <div class="gb-meta"><time dateTime={entry.created_at}>{new Date(entry.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/London'})}</time>{entry.website&&<> · <a href={entry.website} target="_blank" rel="nofollow ugc noopener noreferrer">Website</a></>}</div>
      <p>{entry.message}</p>
    </article>)}
    {loading&&<p role="status">Loading entries…</p>}
    {!loading&&!entries.length&&!error&&<p>No entries yet. Be the first to sign!</p>}
    {!loading&&error&&!entries.length&&<button type="button" onClick={()=>{setError('');load()}}>Try again</button>}
    {more&&<button class="gb-more" type="button" disabled={loading} onClick={()=>load(entries.at(-1)?.id)}>Older entries</button>}
    <noscript>JavaScript is needed to sign and read the guestbook.</noscript>
  </div>;
}
