'use client';
import { useEffect, useState, useTransition } from 'react';
import { getTimes, requestBooking, type BookingResult } from '@/app/(site)/booking-actions';
import { AREAS, DAYS_AHEAD, MAX_PARTY, addDays, dubaiDate } from '@/lib/booking-rules';
import { PreorderSummary } from './reference-scenes';

export function Booking() {
 const [guests,setGuests]=useState(2); const [date,setDate]=useState(''); const [area,setArea]=useState<string>(AREAS[0]);
 const [loaded,setLoaded]=useState<{key:string;times:string[];failed?:boolean}>(); const [time,setTime]=useState('');
 const [result,setResult]=useState<BookingResult>({}); const [sending,start]=useTransition(); const [attempt,setAttempt]=useState(0);
 const key=date?`${date}|${guests}|${area}|${attempt}`:'';
 useEffect(()=>{
  if(!key) return;
  let stale=false;
  getTimes(date,guests,area).then(times=>{if(!stale)setLoaded({key,times});},()=>{if(!stale)setLoaded({key,times:[],failed:true});});
  return ()=>{stale=true;};
 },[key,date,guests,area]);
 const current=loaded?.key===key?loaded:undefined; const times=current?.times??[];
 const chosen=times.includes(time)?time:'';
 const hint=!date?'Choose a date first':!current?'Checking tables…':current.failed?'Could not check tables':times.length?'Choose a time':'No tables free';
 return <section className="booking section" id="booking"><div><p className="eyebrow">A seat at our table</p><h2>Good evenings<br/>start here.</h2><p>A quiet dinner for two or the whole table together.<br/>Make a little room for something delicious.</p><div className="booking-note">Send a request and we’ll confirm<br/>by phone or WhatsApp.</div></div>
  <form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);start(async()=>{try{const next=await requestBooking(data);setResult(next);if(next.error)setAttempt(a=>a+1);}catch{setResult({error:'We could not send your request. Please try again.'});}});}}>
   <h3>Book a table.</h3>
   {result.reference?<div role="status"><p><strong>Request received.</strong> Your reference is <strong>{result.reference}</strong>.</p><p>Your table is not confirmed yet. We’ll contact you by phone or WhatsApp.</p></div>:<>
   <PreorderSummary/>
   <div className="form-row"><label>Date<input type="date" name="date" required value={date} onChange={e=>setDate(e.target.value)} onFocus={e=>{const today=dubaiDate(new Date());e.currentTarget.min=today;e.currentTarget.max=addDays(today,DAYS_AHEAD);}}/></label><label>Time<select name="time" required value={chosen} onChange={e=>setTime(e.target.value)}><option value="" disabled>{hint}</option>{times.map(t=><option key={t}>{t}</option>)}</select></label></div>
   <label>Where would you like to sit?<select name="area" value={area} onChange={e=>setArea(e.target.value)}>{AREAS.map(a=><option key={a}>{a}</option>)}</select></label>
   <div className="guest-row"><span>Guests</span><div><button type="button" aria-label="Fewer guests" disabled={guests===1} onClick={()=>setGuests(guests-1)}>−</button><output>{guests}</output><button type="button" aria-label="More guests" disabled={guests===MAX_PARTY} onClick={()=>setGuests(guests+1)}>+</button></div><input type="hidden" name="guests" value={guests}/></div>
   {current&&!current.failed&&!times.length&&<p role="status">No table for {guests} there on that day. Try another area or date, or call us for larger groups.</p>}
   <div className="form-row"><label>Your name<input autoComplete="name" name="name" required maxLength={120} placeholder="Full name"/></label><label>Phone number<input type="tel" autoComplete="tel" name="phone" required placeholder="Your contact number"/></label></div>
   <label>Anything we should know? (optional)<input name="notes" maxLength={300} placeholder="Allergies, a birthday…"/></label>
   <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{position:'absolute',left:'-9999px'}}/>
   <button className="button yellow" type="submit" disabled={sending}>{sending?'Sending…':'Request a table ↗'}</button>
   <p role="alert">{result.error}</p>
   <p>We use your name and phone number only to manage this booking.</p>
   </>}
  </form></section>;
}
