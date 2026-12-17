'use client';
import { motionReduced } from './motion-preference';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, useTransition, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, Clock, Hand, LocateFixed, RotateCw, ShieldCheck, Users, ZoomIn, ZoomOut } from 'lucide-react';
import { Turnstile } from '@/components/turnstile';
import { getTables, getTimes, requestBooking, type BookingResult } from '@/app/(site)/booking-actions';
import { DAYS_AHEAD, MAX_PARTY, addDays, dubaiDate, type TableOption, type TableState } from '@/lib/booking-rules';
import { COUNTER, LANTERNS, PLANTS, SPOTS, STOOLS, ZONES, chairsFor } from '@/lib/floor-plan';
import { PreorderSummary } from './reference-scenes';
import VenuePlan from './venue-plan';
import dynamic from 'next/dynamic';
const VenueScene=dynamic(()=>import('./venue-scene'),{ssr:false});

const NARROW = '(max-width: 700px)';
const subscribe = (cb: () => void) => { const m = window.matchMedia(NARROW); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };
const isNarrow = () => window.matchMedia(NARROW).matches;
const subscribeReady=()=>()=>{};
const clientReady=()=>true;
const serverReady=()=>false;
const SHORT: Record<string, string> = { 'Sunset deck': 'Deck', Terrace: 'Terrace', Lounge: 'Lounge', 'Bar counter': 'Bar' };
const STATE_TEXT: Record<TableState, string> = { idle: 'choose a time first', free: 'free', taken: 'taken', small: 'too small for your group', large: 'kept for larger groups' };
const SEA = ['Sunset deck', 'Terrace'];
const dayLabel = (d: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
const DEFAULT_SPIN = -12;
const EMPTY_TABLES:TableOption[]=[];
const STEPS=['Your evening','Your table','Your details','Review'] as const;
const SITE_KEY=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
type BookingStep='evening'|'table'|'details'|'review';

export function Booking() {
 const narrow = useSyncExternalStore(subscribe, isNarrow, () => false);
 const hydrated=useSyncExternalStore(subscribeReady,clientReady,serverReady);
 const [date, setDate] = useState(''); const [guests, setGuests] = useState(2); const [time, setTime] = useState('');
 const [attempt, setAttempt] = useState(0);
 const [timesLoaded, setTimesLoaded] = useState<{ key: string; times: string[]; failed?: boolean }>();
 const [tablesLoaded, setTablesLoaded] = useState<{ key: string; tables: TableOption[]; failed?: boolean }>();
 const [pickedId, setPickedId] = useState<number | 'auto' | null>(null);
 const [step, setStep] = useState<BookingStep>('evening');
 const [contact,setContact]=useState({name:'',phone:'',notes:'',website:''});
 const [token,setToken]=useState('');
 const [result, setResult] = useState<BookingResult>({});
 const [sending, start] = useTransition();
 const [preferredMode, setMode] = useState<'d3' | 'd2'>();
 const mode=preferredMode??(narrow?'d2':'d3');
 const [spin, setSpin] = useState(DEFAULT_SPIN); const [zoom, setZoom] = useState(1);
 const [area, setArea] = useState<string | null>(); // undefined: the default for this screen size
 const [dragging, setDragging] = useState(false);
 const drag = useRef<{ x: number; y:number; spin: number; moved: boolean } | null>(null);
 const suppressTableClick=useRef(false);
 const dragReset=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(dragReset.current)clearTimeout(dragReset.current);},[]);
 const sectionRef=useRef<HTMLElement>(null);
 const panelRef = useRef<HTMLElement>(null);
 const mapRef=useRef<HTMLDivElement>(null);

 const timesKey = date ? `${date}|${guests}|${attempt}` : '';
 useEffect(() => {
  if (!timesKey) return;
  let stale = false;
  getTimes(date, guests).then(times => { if (!stale) setTimesLoaded({ key: timesKey, times }); }, () => { if (!stale) setTimesLoaded({ key: timesKey, times: [], failed: true }); });
  return () => { stale = true; };
 }, [timesKey, date, guests]);
 const timesNow = timesLoaded?.key === timesKey ? timesLoaded : undefined;
 const times = timesNow?.times ?? [];
 const chosenTime = times.includes(time) ? time : '';

 const tablesKey = `${date}|${chosenTime}|${guests}|${attempt}`;
 useEffect(() => {
  let stale = false;
  getTables(date, chosenTime, guests).then(tables => { if (!stale) setTablesLoaded({ key: tablesKey, tables }); }, () => {if(!stale)setTablesLoaded({key:tablesKey,tables:[],failed:true});});
  return () => { stale = true; };
 }, [tablesKey, date, chosenTime, guests]);
 const fresh = tablesLoaded?.key === tablesKey && !tablesLoaded?.failed;
 const tablesFailed = tablesLoaded?.key === tablesKey && tablesLoaded.failed;
 const tables = tablesLoaded?.tables ?? EMPTY_TABLES;
 const free = fresh ? tables.filter(t => t.state === 'free') : [];
 const picked = pickedId === 'auto' ? (free.length ? 'auto' as const : undefined) : free.find(t => t.id === pickedId);
 const current:BookingStep = !date||!chosenTime?'evening':(step==='details'||step==='review')&&!picked?'table':step;
 const stepIndex=['evening','table','details','review'].indexOf(current);
 const biggest = Math.max(0, ...tables.map(t => t.seats));
 const pickedName = picked === 'auto' ? 'Best free table' : picked ? `${picked.label} · ${picked.area}` : '';

 const focus = area === undefined ? null : area;
 const areaFree=free.filter(t=>!focus||t.area===focus).sort((a,b)=>ZONES.findIndex(z=>z.name===a.area)-ZONES.findIndex(z=>z.name===b.area)||a.seats-b.seats||a.label.localeCompare(b.label));
 const zone = ZONES.find(z => z.name === focus);
 const d3 = mode === 'd3';
 const tilt = d3 ? 46 : 0, turn = d3 ? spin : 0;
 const scale = (d3 ? (zone&&narrow?0.88:0.70) : 0.84) * zoom * (zone ? Math.min(narrow ? 2 : 1.6, (narrow ? 95 : 80) / zone.w) : 1);
 const tx = zone ? 50 - (zone.x + zone.w / 2) : 0, ty = zone ? 50 - (zone.y + zone.h / 2) : 0;
 const stageStyle = { '--tilt': `${tilt}deg`, '--spin': `${turn}deg` } as CSSProperties;
 const floorStyle = { transform: `rotateX(${tilt}deg) rotateZ(${turn}deg) scale(${scale}) translate(${tx}%, ${ty}%)` };

 const endDrag = () => { if(drag.current?.moved){suppressTableClick.current=true;if(dragReset.current)clearTimeout(dragReset.current);dragReset.current=setTimeout(()=>{suppressTableClick.current=false;},350);}drag.current = null; setDragging(false); };
 const scrollToStep=(next:BookingStep)=>{setStep(next);requestAnimationFrame(()=>{const target=next==='details'||next==='review'?panelRef.current:next==='table'&&narrow?mapRef.current:sectionRef.current;target?.scrollIntoView({behavior:motionReduced()?'instant':'smooth',block:'start'});target?.querySelector<HTMLElement>('[data-step-title]')?.focus({preventScroll:true});});};
 const choose = useCallback((id: number | 'auto') => { if(suppressTableClick.current)return;setPickedId(id); setStep('table'); setResult({}); },[]);
 const scenePickedId=picked&&picked!=='auto'?picked.id:null;
 const sceneState={tables,fresh,pickedId:scenePickedId,focus:focus??null,narrow,spin,zoom};
 const toDetails = () => {if(picked)scrollToStep('details');};
 function sendRequest(){if(!picked||sending)return;const data=new FormData();for(const [key,value] of Object.entries(contact))data.set(key,value);data.set('date',date);data.set('time',chosenTime);data.set('guests',String(guests));data.set('table',picked==='auto'?'':String(picked.id));data.set('cf-turnstile-response',token);start(async()=>{try{const next=await requestBooking(data);setResult(next);if(next.error){setAttempt(a=>a+1);setStep('table');}}catch{setResult({error:'We could not send your request. Please try again. Your details have been kept.'});}});}
 const resetView = () => { setSpin(DEFAULT_SPIN); setZoom(1); setArea(undefined); };

 if (result.reference) return <section className="table-booking section" id="booking" aria-labelledby="booking-title">
  <div className="tb-head"><p className="eyebrow">A seat at our table</p><h2 id="booking-title">Request received.</h2></div>
  <div className="tb-panel tb-done" role="status">
   <p>Your reference is <strong>{result.reference}</strong>.</p>
   <p>Your table is not confirmed yet. We’ll contact you by phone or WhatsApp.</p>
   <p>You can check or cancel it any time on <a href={`/my-booking?ref=${result.reference}`} className="tb-link" style={{display:'inline',margin:0,padding:0}}>Check my booking</a>. Keep your reference and phone number.</p>
   <CheckCircle2 size={42} aria-hidden/><p>We’ll confirm the details with you before your visit.</p><button type="button" className="tb-link" onClick={() => { setResult({}); setPickedId(null); setStep('evening'); setTime(''); setAttempt(a => a + 1); }}>Book another table</button>
  </div>
 </section>;

 return <section ref={sectionRef} className="table-booking section" id="booking" data-step={current} data-ready={Boolean(chosenTime&&fresh)} aria-labelledby="booking-title" onFocusCapture={e=>{if(narrow&&(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)){const field=e.target;requestAnimationFrame(()=>field.scrollIntoView({block:'center',behavior:'instant'}));}}}>
  <div className="tb-head"><div><p className="eyebrow">A seat at our table</p><h2 id="booking-title" data-step-title tabIndex={-1}><span className="tb-desktop-title">A little closer.<br/>A little more Loomi.</span><span className="tb-mobile-title">Book your table.</span></h2><p>Your favourite spot is just a few steps away.</p></div><span className="tb-head-note"><ShieldCheck size={18}/>Choose your table.<br/>Review before you request.</span></div>
  <ol className="tb-steps" aria-label="Booking progress">{STEPS.map((label,i)=><li key={label} aria-current={stepIndex===i?'step':undefined} data-complete={i<stepIndex}><button type="button" disabled={i>stepIndex||sending} onClick={()=>scrollToStep((['evening','table','details','review'] as BookingStep[])[i])}><span>{i<stepIndex?<Check size={14}/>:i+1}</span><div><small>Step {i+1}</small>{label}</div></button></li>)}</ol>
  <div className="tb-evening-intro"><h3>First, plan your evening.</h3><p>Choose a date, your group size and an available time. Then find your favourite table.</p></div>

  <div className="tb-controls">
   <label className="tb-field"><CalendarDays size={18} aria-hidden/>
    <span className="tb-control-label">Date</span><input aria-label="Date" type="date" disabled={!hydrated} required value={date} onChange={e => {setDate(e.target.value);setPickedId(null);setTime('');setResult({});}} onFocus={e => { const today = dubaiDate(new Date()); e.currentTarget.min = today; e.currentTarget.max = addDays(today, DAYS_AHEAD); }}/></label>
   <label className="tb-field"><Clock size={18} aria-hidden/>
    <span className="tb-control-label">Time</span><select aria-label="Time" disabled={!date||!timesNow||timesNow.failed||!times.length} value={chosenTime} onChange={e => {setTime(e.target.value);setPickedId(null);setResult({});}}><option value="" disabled>{!date ? 'Choose date first' : !timesNow ? 'Checking…' : timesNow.failed ? 'Could not load' : times.length ? 'Choose time' : 'None free'}</option>{times.map(t => <option key={t}>{t}</option>)}</select></label>
   <label className="tb-field tb-guests"><Users size={18} aria-hidden/>
    <span className="tb-control-label">Guests</span><select aria-label="Guests" disabled={!hydrated} value={guests} onChange={e => {setGuests(Number(e.target.value));setPickedId(null);setResult({});}}>{Array.from({ length: MAX_PARTY }, (_, i) => i + 1).map(n => <option key={n} value={n}>{`${n} ${n === 1 ? 'guest' : 'guests'}`}</option>)}</select></label>
  </div>
  {current==='evening'&&<div className="tb-evening-next">{date&&timesNow?.failed?<p role="alert">We couldn’t load available times. <button className="tb-link" onClick={()=>setAttempt(a=>a+1)}>Try again</button></p>:date&&timesNow&&!times.length?<p role="status">No times are available for this date and group size. Please try another date.</p>:<p><span className="tb-status-dot"/>{chosenTime?`${dayLabel(date)} · ${chosenTime} · ${guests} guests`:'Your table will be checked for this date and time.'}</p>}<button type="button" className="tb-primary" disabled={!chosenTime} onClick={()=>scrollToStep('table')}>Choose your table <ArrowRight size={16}/></button></div>}
  {current!=='evening'&&<div className="tb-evening-summary"><span><CalendarDays size={16}/>{dayLabel(date)} <b>·</b> {chosenTime} <b>·</b> {guests} guests</span><button type="button" className="tb-link" disabled={sending} onClick={()=>scrollToStep('evening')}>Change evening</button></div>}

  <div className="tb-layout">
   <div className="tb-map" ref={mapRef} inert={current==='details'||current==='review'}>
    <div className="tb-map-heading"><div><p className="eyebrow">Find your favourite spot</p><h3 data-step-title tabIndex={-1}>Choose a table</h3></div><span>Sea-facing tables & cosy corners</span></div>
    <div className="tb-areas" role="group" aria-label="Show area">
     <button type="button" aria-pressed={!zone} onClick={() => setArea(null)}>All</button>
     {ZONES.map(z => <button key={z.name} type="button" aria-pressed={zone?.name === z.name} onClick={e => {setArea(z.name);e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest'});}}>{narrow ? SHORT[z.name] : z.name}{chosenTime&&fresh&&<span className="tb-area-count">{free.filter(t=>t.area===z.name).length}</span>}</button>)}
    </div>

    <div className="tb-visual" id="booking-venue-view">
    <div className="tb-view-switch" role="group" aria-label="Venue view"><button type="button" aria-pressed={!d3} onClick={()=>setMode('d2')}>2D map</button><button type="button" aria-pressed={d3} onClick={()=>setMode('d3')}>3D venue</button></div>
    <div className={`tb-stage ${mode}`} data-area={focus||'all'} style={stageStyle} role="group" aria-label="Restaurant floor plan. Tables are buttons."
     onPointerDown={e => { if (d3 && e.button === 0) drag.current = { x: e.clientX,y:e.clientY, spin, moved: false }; }}
     onPointerMove={e => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x,dy=e.clientY-d.y;if(!d.moved&&Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){endDrag();return;} if (!d.moved) { if (Math.abs(dx) < 8) return; d.moved = true; setDragging(true); e.currentTarget.setPointerCapture(e.pointerId); } setSpin(Math.max(-55,Math.min(35,d.spin + dx * 0.16))); }}
     onPointerUp={endDrag} onPointerCancel={endDrag}>
     {d3&&<VenueScene state={sceneState} onChoose={choose}/>}
     {!d3&&<VenuePlan tables={tables} fresh={fresh} pickedId={scenePickedId} focus={focus} onChoose={choose}/>}
     {d3&&<div className="tb-scene-caption" aria-hidden="true"><span>{focus||'Loomi · by the sea'}</span><small>{chosenTime&&fresh?'Select a table marker':'Explore the venue'}</small></div>}
     <div className={`tb-floor${dragging ? ' dragging' : ''}`} style={floorStyle}>
      <div className="tb-sea"/>
      <div className="tb-sea-label">The best kind of sea view</div>
      {ZONES.map(z => <div key={z.name} className={`tb-zone zone-${z.floor}${zone && zone.name !== z.name ? ' dim' : ''}`} style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%` }}/>)}
      <div className="tb-rug" style={{ left: `${SPOTS.L1.x}%`, top: `${SPOTS.L1.y}%` }}/>
      <div className="tb-rail tb-stand"/>
      <div className="tb-hedge" style={{ left: 0, width: '44%' }}/><div className="tb-hedge" style={{ left: '56%', width: '44%' }}/>
      <div className="tb-wall wall-left"><span className="tb-fu">✦</span></div>
      <div className="tb-wall wall-right"/>
      <div className="tb-low tb-stand" style={{ left: 0, width: '44%' }}/><div className="tb-low tb-stand" style={{ left: '56%', width: '44%' }}/>
      <div className="tb-counter" style={{ left: `${COUNTER.x}%`, top: `${COUNTER.y}%`, width: `${COUNTER.w}cqw`, height: `${COUNTER.h}cqw` }}>
       <span className="tb-counter-side" style={{ width: `${COUNTER.h}cqw` }}/><span className="tb-counter-end"/><span className="tb-counter-top"/>
      </div>
      {STOOLS.map((s, i) => <span key={i} className="tb-stool" style={{ left: `${s.x}%`, top: `${s.y}%` }}/>)}
      {PLANTS.map((p, i) => <span key={i} className="tb-plant" style={{ left: `${p.x}%`, top: `${p.y}%` }}><span className="pot"/><span className="leaf"/><span className="leaf"/></span>)}
      <span className="tb-entrance">Entrance</span>
      {ZONES.map(z => <span key={z.name} hidden={narrow&&!!zone&&zone.name!==z.name} className="tb-zone-tag" style={{ left: `${z.tag.x}%`, top: `${z.tag.y}%` }}>{z.name}</span>)}
      {tables.map(t => {
       const spot = SPOTS[t.label];
       if (!spot) return null;
       const state = fresh ? t.state : 'idle';
       const isPicked = picked !== 'auto' && picked?.id === t.id;
       return <button key={t.id} type="button" hidden={narrow&&!!zone&&zone.name!==t.area} disabled={state !== 'free'} aria-pressed={isPicked} onClick={() => choose(t.id)}
        aria-label={`Table ${t.label}, ${t.area}, ${t.seats} seats, ${isPicked ? 'selected' : STATE_TEXT[state]}`}
        className={`tb-table ${spot.shape}${spot.stools ? ' stools' : ''} ${isPicked ? 'is-picked' : `is-${state}`}`}
        style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.w}cqw`, height: `${spot.h}cqw` }}>
        <span className="tb-shadow"/>
        {isPicked && <span className="tb-ring"/>}
        {spot.sofa ? <><span className="tb-sofa low"/><span className="tb-sofa"/></> : chairsFor(spot, t.seats).map((c, i) => <span key={i} className="tb-chair" style={{ transform: `translate(${c.dx}cqw, ${c.dy}cqw) rotate(${c.a}deg) translateZ(1cqw)` }}><span className="tb-chair-back"/></span>)}
        <span className="tb-table-pedestal"/><span className="tb-top under"/><span className="tb-top"/><span className="tb-place-setting setting-one"/><span className="tb-place-setting setting-two"/><span className="tb-lamp"/>
        <span className="tb-tag"><b>{t.label}<small>{t.seats} seats</small></b>{isPicked ? <i className="ok">✓</i> : state === 'taken' ? <i className="no">✕</i> : null}</span>
       </button>;
      })}
      {LANTERNS.map((l, i) => <span key={i} className="tb-lantern" style={{ left: `${l.x}%`, top: `${l.y}%` }}/>)}
     </div>
     {!chosenTime && <p className="tb-hint">{!date ? 'Choose a date and time to see free tables' : 'Now choose a time'}</p>}
    </div>

    {d3&&<div className="tb-tools">
     <button type="button" disabled={!d3} onClick={() => setSpin(s => s>=25?-35:s+15)} aria-label="Rotate the room"><RotateCw size={18} aria-hidden/><span>Rotate</span></button>
     <button type="button" onClick={() => setZoom(z => Math.min(2.2, z * 1.25))} aria-label="Zoom in"><ZoomIn size={18} aria-hidden/><span>Zoom in</span></button>
     <button type="button" onClick={() => setZoom(z => Math.max(0.7, z / 1.25))} aria-label="Zoom out"><ZoomOut size={18} aria-hidden/><span>Zoom out</span></button>
     <button type="button" onClick={resetView} aria-label="Reset view"><LocateFixed size={18} aria-hidden/><span>Reset</span></button>
     {d3 && <span className="tb-drag"><Hand size={16} aria-hidden/> Drag to turn</span>}
    </div>}
    <ul className="tb-legend" aria-label="Key">
     <li><i className="free"/>Free</li><li><i className="picked"/>Your table</li><li><i className="taken"/>Taken</li><li><i className="off"/>Not for {guests}</li>
    </ul>
    </div>
    <p className="tb-selection-status" role="status">{picked?`Selected: ${pickedName}. ${guests} ${guests===1?'guest':'guests'} at ${chosenTime}.`:chosenTime&&fresh?'Select a free table or choose from the list below.':''}</p>
    {chosenTime && fresh && biggest > 0 && guests > biggest && <p className="tb-alert">For groups over {biggest}, please call us and we’ll set up a table.</p>}
    {tablesLoaded?.key===tablesKey&&tablesLoaded.failed&&<p className="tb-alert" role="alert">We couldn’t check the tables. <button className="tb-link" onClick={()=>setAttempt(a=>a+1)}>Check again</button></p>}
    {current==='table'&&<div className="tb-table-alternatives"><p>{tablesFailed?'Table availability is unavailable. Please use Check again above.':!fresh?'Checking available tables…':!areaFree.length?`No tables are available ${focus?`in ${focus}`:'at this time'} for your group. Try another ${focus?'area or time':'time'}.`:`${areaFree.length} ${areaFree.length===1?'table fits':'tables fit'} your group${focus?` in ${focus}`:''}. Select a table on the map or from the list.`}</p><div className="tb-table-list" aria-label="Available tables">{areaFree.map(t=><button key={t.id} type="button" aria-pressed={picked!=='auto'&&picked?.id===t.id} onClick={()=>choose(t.id)}><strong>{t.label}</strong><span>{t.area}<small>{t.seats} seats · {SPOTS[t.label]?.view||'Made for sharing'}</small></span>{picked!=='auto'&&picked?.id===t.id?<Check size={17}/>:<ArrowRight size={17}/>}</button>)}</div>{fresh&&free.length>0&&<button type="button" className="tb-link" onClick={()=>choose('auto')}>Choose the best available table for me</button>}</div>}

    {picked && current === 'table' && <div className="tb-bar"><div><b>{pickedName}</b><span>{guests} guests · {chosenTime}</span></div><button type="button" onClick={toDetails}>Continue <ArrowRight size={15}/></button></div>}
   </div>

   <aside className="tb-panel" ref={panelRef} aria-label="Your booking">
    {current==='review'&&picked?<div className="tb-review"><span className="tb-panel-eyebrow">One last look</span><h3 data-step-title tabIndex={-1}>Your evening,<br/>all together.</h3><p className="tb-pick">{pickedName}</p><ul className="tb-facts"><li><CalendarDays size={18}/>{dayLabel(date)}</li><li><Clock size={18}/>{chosenTime}</li><li><Users size={18}/>{guests} guests</li></ul><dl><div><dt>Your name</dt><dd>{contact.name}</dd></div><div><dt>Contact number</dt><dd>{contact.phone}</dd></div>{contact.notes&&<div><dt>Your note</dt><dd>{contact.notes}</dd></div>}</dl><PreorderSummary/><p className="tb-confirmation-note"><ShieldCheck size={18}/>This is a reservation request. Our team will contact you to confirm your table.</p>{SITE_KEY&&<Turnstile siteKey={SITE_KEY} onToken={setToken}/>}<button type="button" className="tb-primary" disabled={sending||(!!SITE_KEY&&!token)} onClick={sendRequest}>{sending?'Sending your request…':SITE_KEY&&!token?'Checking you are human…':'Request this table'}<ArrowRight size={16}/></button><button className="tb-link" disabled={sending} onClick={()=>scrollToStep('details')}>Edit your details</button></div>:current === 'details' && picked ? <form onSubmit={e => {e.preventDefault();if(!contact.name.trim()){e.currentTarget.querySelector<HTMLInputElement>('[name="name"]')?.focus();return;}const phone=e.currentTarget.querySelector<HTMLInputElement>('[name="phone"]');if(!/^\+?\d{7,15}$/.test(contact.phone.replace(/[\s().-]/g,''))){phone?.setCustomValidity('Enter a phone number with 7 to 15 digits, including your country code.');phone?.reportValidity();return;}scrollToStep('review');}}>
     <span className="tb-panel-eyebrow">Nearly there</span><h3 data-step-title tabIndex={-1}>Who’s joining us?</h3>
     <p className="tb-pick">{pickedName}</p>
     <p className="tb-sub">{dayLabel(date)} · {chosenTime} · {guests} {guests === 1 ? 'guest' : 'guests'}</p>
     <PreorderSummary/>
     <input type="hidden" name="date" value={date}/><input type="hidden" name="time" value={chosenTime}/><input type="hidden" name="guests" value={guests}/><input type="hidden" name="table" value={picked === 'auto' ? '' : picked.id}/>
     <label>Your name<input autoComplete="name" name="name" required maxLength={120} placeholder="Full name" value={contact.name} onChange={e=>setContact({...contact,name:e.target.value})}/></label>
     <label>Phone number<input type="tel" autoComplete="tel" name="phone" required maxLength={25} placeholder="e.g. +971 50 123 4567" value={contact.phone} onChange={e=>{e.currentTarget.setCustomValidity('');setContact({...contact,phone:e.target.value});}}/></label>
     <label>Anything we should know? (optional)<input name="notes" maxLength={300} placeholder="Allergies, a birthday…" value={contact.notes} onChange={e=>setContact({...contact,notes:e.target.value})}/></label>
     <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="tb-trap" value={contact.website} onChange={e=>setContact({...contact,website:e.target.value})}/>
     <button className="tb-primary" type="submit">Review your booking <ArrowRight size={16}/></button>
     <button type="button" className="tb-link" onClick={() => scrollToStep('table')}><ArrowLeft size={14}/> Change table</button>
     <p className="tb-note">We use your name and phone number only to manage this booking.</p>
    </form> : <>
     <span className="tb-panel-eyebrow">Your evening at Loomi</span><h3>Your table</h3>
     {picked ? <><p className="tb-pick">{pickedName}</p><p className="tb-sub">{picked === 'auto' ? 'We’ll choose the best fit for your group.' : `${SPOTS[picked.label]?.view ?? picked.area} · ${picked.seats} seats`}</p></>
      : <p className="tb-sub">{!date ? 'Pick a date to begin.' : !chosenTime ? 'Now choose a time.' : tablesFailed ? 'Could not check tables. Please try again.' : !fresh ? 'Checking tables…' : free.length ? 'Tap a free table on the map.' : 'No tables free at this time. Try another time.'}</p>}
     <ul className="tb-facts">
      <li><CalendarDays size={18} aria-hidden/>{date ? dayLabel(date) : 'No date yet'}</li>
      <li><Clock size={18} aria-hidden/>{chosenTime || 'No time yet'}</li>
      <li><Users size={18} aria-hidden/>{guests} {guests === 1 ? 'guest' : 'guests'}</li>
     </ul>
     {picked && picked !== 'auto' && <div className={`tb-view ${SEA.includes(picked.area) ? 'sea' : 'room'}`}><span>The feel from your table</span></div>}
     <button type="button" className="tb-primary" disabled={!picked} onClick={toDetails}>Continue to details <ArrowRight size={16}/></button>
     {chosenTime && free.length > 0 && picked !== 'auto' && <button type="button" className="tb-link" onClick={() => choose('auto')}>No preference? Choose for me</button>}
     <p className="tb-note">Our team will confirm your reservation.</p>
    </>}
    {result.error && <p role="alert" className="tb-alert">{result.error}</p>}
   </aside>
  </div>
 </section>;
}
