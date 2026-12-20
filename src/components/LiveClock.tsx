import { useEffect, useState } from 'preact/hooks';
import './time-circuits.css';

const segments: Record<string, string> = {
  '0':'abcdef','1':'bc','2':'abdeg','3':'abcdg','4':'bcfg',
  '5':'acdfg','6':'acdefg','7':'abc','8':'abcdefg','9':'abcdfg','-':'g'
};
type ClockValues = {month:string; day:string; year:string; period:string; hour:string; minute:string};
const empty:ClockValues = {month:'---',day:'--',year:'----',period:'--',hour:'--',minute:'--'};
const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone:'Europe/London', month:'short', day:'2-digit', year:'numeric',
  hour:'2-digit', minute:'2-digit', hour12:true
});
const periodFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone:'Europe/London', hour:'2-digit', hour12:false
});
function timeFor(date:Date):ClockValues {
  const parts = Object.fromEntries(formatter.formatToParts(date).map(p=>[p.type,p.value]));
  const hour24=Number(periodFormatter.format(date));
  return {
    month:(parts.month || '---').toUpperCase(),
    day:parts.day || '--',
    year:parts.year || '----',
    period:(parts.dayPeriod || (hour24>=12?'PM':'AM')).toUpperCase(),
    hour:parts.hour || '--',
    minute:parts.minute || '--'
  };
}
function currentTime():ClockValues { return timeFor(new Date()); }
function Field({label, value, field, segmented=true}: {label:string;value:string;field:keyof ClockValues;segmented?:boolean}) {
  return <div class={field==='period'?'period-field':'circuit-field'}>
    <span class="field-label">{label}</span>
    <span class={field==='period'?'period':'readout'+(field==='month'?' month-readout':'')} data-field={field} data-value={value} role={field==='period'||segmented?'img':undefined} aria-label={field==='period'?'Current period: '+value:segmented?value:undefined}>
      {field==='period' ? <>
        <span className={'period-option '+(value==='AM'?'active':'')}>AM</span>
        <span className={'period-option '+(value==='PM'?'active':'')}>PM</span>
      </> : segmented?[...value].map((character,index)=><span class="digit" aria-hidden="true" key={index}>
        {[...(segments[character]||'')].map(segment=><i class={'led-segment s-'+segment} key={segment}/>)}
      </span>):value}
    </span>
  </div>;
}
export default function LiveClock(){
  // Keep the server and first client render identical; read live time after hydration.
  const [clock,setClock] = useState<ClockValues>(empty);
  const [travelDate,setTravelDate] = useState<Date|null>(null);
  useEffect(()=>{
    const tick=()=>setClock(previous=>{
      const next=travelDate ? timeFor(travelDate) : currentTime();
      return Object.keys(next).every(key=>next[key as keyof ClockValues]===previous[key as keyof ClockValues]) ? previous : next;
    });
    tick();
    const id=window.setInterval(tick,1000);
    return ()=>window.clearInterval(id);
  },[travelDate]);
  useEffect(()=>{
    const links=Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-article-date],a[data-time-year]'));
    let pointerDate:Date|null=null;
    let focusDate:Date|null=null;
    const readDate=(event:Event)=>{
      const link=event.currentTarget as HTMLAnchorElement;
      const value=link.dataset.articleDate;
      const year=link.dataset.timeYear;
      const date=value ? new Date(value) : year && /^\d{4}$/.test(year) ? new Date(Date.UTC(Number(year),0,1)) : null;
      if(!date)return null;
      return Number.isNaN(date.getTime()) ? null : date;
    };
    const update=()=>setTravelDate(pointerDate ?? focusDate);
    const pointerEnter=(event:Event)=>{pointerDate=readDate(event);update()};
    const pointerLeave=()=>{pointerDate=null;update()};
    const focus=(event:Event)=>{focusDate=readDate(event);update()};
    const blur=()=>{focusDate=null;update()};
    links.forEach(link=>{
      link.addEventListener('pointerenter',pointerEnter);
      link.addEventListener('pointerleave',pointerLeave);
      link.addEventListener('focus',focus);
      link.addEventListener('blur',blur);
    });
    return ()=>{
      links.forEach(link=>{
        link.removeEventListener('pointerenter',pointerEnter);
        link.removeEventListener('pointerleave',pointerLeave);
        link.removeEventListener('focus',focus);
        link.removeEventListener('blur',blur);
      });
    };
  },[]);
  return <section className={['time-circuits',travelDate?'time-traveling':''].filter(Boolean).join(' ')} aria-label={travelDate?'Article date and time':'Current UK date and time'}>
    <div class="circuit circuit-present" data-circuit="present">
      <div class="circuit-fields">
        <Field label="MONTH" field="month" value={clock.month} segmented={false}/>
        <Field label="DAY" field="day" value={clock.day}/>
        <Field label="YEAR" field="year" value={clock.year}/>
        <Field label="AM/PM" field="period" value={clock.period} segmented={false}/>
        <Field label="HOUR" field="hour" value={clock.hour}/>
        <span class="clock-colon" aria-hidden="true">:</span>
        <Field label="MIN" field="minute" value={clock.minute}/>
      </div>
    </div>
  </section>;
}
