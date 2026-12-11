'use client';
import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type CSSProperties } from 'react';
import { CalendarDays, Clock, Hand, LocateFixed, RotateCw, Users, ZoomIn, ZoomOut } from 'lucide-react';
import { getTables, getTimes, requestBooking, type BookingResult } from '@/app/(site)/booking-actions';
import { DAYS_AHEAD, MAX_PARTY, addDays, dubaiDate, type TableOption, type TableState } from '@/lib/booking-rules';
import { COUNTER, LANTERNS, PLANTS, SPOTS, STOOLS, ZONES, chairsFor } from '@/lib/floor-plan';
import { PreorderSummary } from './reference-scenes';

const NARROW = '(max-width: 700px)';
const subscribe = (cb: () => void) => { const m = window.matchMedia(NARROW); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };
const isNarrow = () => window.matchMedia(NARROW).matches;
const SHORT: Record<string, string> = { 'Sunset deck': 'Deck', Terrace: 'Terrace', Lounge: 'Lounge', 'Bar counter': 'Bar' };
const STATE_TEXT: Record<TableState, string> = { idle: 'choose a time first', free: 'free', taken: 'taken', small: 'too small for your group', large: 'kept for larger groups' };
const SEA = ['Sunset deck', 'Terrace'];
const dayLabel = (d: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
const DEFAULT_SPIN = -20;

export function Booking() {
 const narrow = useSyncExternalStore(subscribe, isNarrow, () => false);
 const [date, setDate] = useState(''); const [guests, setGuests] = useState(2); const [time, setTime] = useState('');
 const [attempt, setAttempt] = useState(0);
 const [timesLoaded, setTimesLoaded] = useState<{ key: string; times: string[]; failed?: boolean }>();
 const [tablesLoaded, setTablesLoaded] = useState<{ key: string; tables: TableOption[] }>();
 const [pickedId, setPickedId] = useState<number | 'auto' | null>(null);
 const [step, setStep] = useState<'pick' | 'details'>('pick');
 const [result, setResult] = useState<BookingResult>({});
 const [sending, start] = useTransition();
 const [mode, setMode] = useState<'d3' | 'd2'>('d3');
 const [spin, setSpin] = useState(DEFAULT_SPIN); const [zoom, setZoom] = useState(1);
 const [area, setArea] = useState<string | null>(); // undefined: the default for this screen size
 const [dragging, setDragging] = useState(false);
 const drag = useRef<{ x: number; spin: number; moved: boolean } | null>(null);
 const panelRef = useRef<HTMLElement>(null);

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
  getTables(date, chosenTime, guests).then(tables => { if (!stale) setTablesLoaded({ key: tablesKey, tables }); }, () => undefined);
  return () => { stale = true; };
 }, [tablesKey, date, chosenTime, guests]);
 const fresh = tablesLoaded?.key === tablesKey;
 const tables = tablesLoaded?.tables ?? [];
 const free = fresh ? tables.filter(t => t.state === 'free') : [];
 const picked = pickedId === 'auto' ? (free.length ? 'auto' as const : undefined) : free.find(t => t.id === pickedId);
 const current = picked ? step : 'pick';
 const biggest = Math.max(0, ...tables.map(t => t.seats));
 const pickedName = picked === 'auto' ? 'Best free table' : picked ? `${picked.label} · ${picked.area}` : '';

 const focus = area === undefined ? (narrow ? 'Terrace' : null) : area;
 const zone = ZONES.find(z => z.name === focus);
 const d3 = mode === 'd3';
 const tilt = d3 ? 55 : 0, turn = d3 ? spin : 0;
 const scale = (d3 ? 0.84 : 0.94) * zoom * (zone ? Math.min(narrow ? 2.1 : 1.9, (narrow ? 120 : 90) / zone.w) : 1);
 const tx = zone ? 50 - (zone.x + zone.w / 2) : 0, ty = zone ? 50 - (zone.y + zone.h / 2) : 0;
 const stageStyle = { '--tilt': `${tilt}deg`, '--spin': `${turn}deg` } as CSSProperties;
 const floorStyle = { transform: `rotateX(${tilt}deg) rotateZ(${turn}deg) scale(${scale}) translate(${tx}%, ${ty}%)` };

 const endDrag = () => { drag.current = null; setDragging(false); };
 const choose = (id: number | 'auto') => { setPickedId(id); setStep('pick'); setResult({}); };
 const toDetails = () => { setStep('details'); requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })); };
 const resetView = () => { setSpin(DEFAULT_SPIN); setZoom(1); setArea(undefined); };

 if (result.reference) return <section className="table-booking section" id="booking" aria-labelledby="booking-title">
  <div className="tb-head"><p className="eyebrow">A seat at our table</p><h2 id="booking-title">Request received.</h2></div>
  <div className="tb-panel tb-done" role="status">
   <p>Your reference is <strong>{result.reference}</strong>.</p>
   <p>Your table is not confirmed yet. We’ll contact you by phone or WhatsApp.</p>
   <button type="button" className="tb-link" onClick={() => { setResult({}); setPickedId(null); setStep('pick'); setTime(''); setAttempt(a => a + 1); }}>Book another table</button>
  </div>
 </section>;

 return <section className="table-booking section" id="booking" aria-labelledby="booking-title">
  <div className="tb-head"><p className="eyebrow">A seat at our table</p><h2 id="booking-title">Find your place at The Wok.</h2><p>Explore the room. Choose your table.</p></div>

  <div className="tb-controls">
   <label className="tb-field"><CalendarDays size={18} aria-hidden/><span className="sr-only">Date</span>
    <input type="date" required value={date} onChange={e => setDate(e.target.value)} onFocus={e => { const today = dubaiDate(new Date()); e.currentTarget.min = today; e.currentTarget.max = addDays(today, DAYS_AHEAD); }}/></label>
   <label className="tb-field"><Clock size={18} aria-hidden/><span className="sr-only">Time</span>
    <select value={chosenTime} onChange={e => setTime(e.target.value)}><option value="" disabled>{!date ? 'Time' : !timesNow ? 'Checking…' : timesNow.failed ? 'Could not load' : times.length ? 'Time' : 'None free'}</option>{times.map(t => <option key={t}>{t}</option>)}</select></label>
   <label className="tb-field tb-guests"><Users size={18} aria-hidden/><span className="sr-only">Guests</span>
    <select value={guests} onChange={e => setGuests(Number(e.target.value))}>{Array.from({ length: MAX_PARTY }, (_, i) => i + 1).map(n => <option key={n} value={n}>{narrow ? n : `${n} ${n === 1 ? 'guest' : 'guests'}`}</option>)}</select></label>
  </div>

  <div className="tb-layout">
   <div className="tb-map">
    <div className="tb-areas" role="group" aria-label="Show area">
     <button type="button" aria-pressed={!zone} onClick={() => setArea(null)}>All</button>
     {ZONES.map(z => <button key={z.name} type="button" aria-pressed={zone?.name === z.name} onClick={() => setArea(z.name)}>{narrow ? SHORT[z.name] : z.name}</button>)}
    </div>

    <div className={`tb-stage ${mode}`} style={stageStyle} role="group" aria-label="Restaurant floor plan. Tables are buttons."
     onPointerDown={e => { if (d3 && e.button === 0) drag.current = { x: e.clientX, spin, moved: false }; }}
     onPointerMove={e => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (!d.moved) { if (Math.abs(dx) < 6) return; d.moved = true; setDragging(true); e.currentTarget.setPointerCapture(e.pointerId); } setSpin(d.spin + dx * 0.35); }}
     onPointerUp={endDrag} onPointerCancel={endDrag}>
     <div className={`tb-floor${dragging ? ' dragging' : ''}`} style={floorStyle}>
      <div className="tb-sea"/>
      {ZONES.map(z => <div key={z.name} className={`tb-zone zone-${z.floor}${zone && zone.name !== z.name ? ' dim' : ''}`} style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%` }}/>)}
      <div className="tb-rug" style={{ left: `${SPOTS.L1.x}%`, top: `${SPOTS.L1.y}%` }}/>
      <div className="tb-rail tb-stand"/>
      <div className="tb-hedge" style={{ left: 0, width: '44%' }}/><div className="tb-hedge" style={{ left: '56%', width: '44%' }}/>
      <div className="tb-wall wall-left"><span className="tb-fu">福</span></div>
      <div className="tb-wall wall-right"/>
      <div className="tb-low tb-stand" style={{ left: 0, width: '44%' }}/><div className="tb-low tb-stand" style={{ left: '56%', width: '44%' }}/>
      <div className="tb-counter" style={{ left: `${COUNTER.x}%`, top: `${COUNTER.y}%`, width: `${COUNTER.w}cqw`, height: `${COUNTER.h}cqw` }}>
       <span className="tb-counter-side" style={{ width: `${COUNTER.h}cqw` }}/><span className="tb-counter-end"/><span className="tb-counter-top"/>
      </div>
      {STOOLS.map((s, i) => <span key={i} className="tb-stool" style={{ left: `${s.x}%`, top: `${s.y}%` }}/>)}
      {PLANTS.map((p, i) => <span key={i} className="tb-plant" style={{ left: `${p.x}%`, top: `${p.y}%` }}><span className="pot"/><span className="leaf"/><span className="leaf"/></span>)}
      <span className="tb-entrance">Entrance</span>
      {ZONES.map(z => <span key={z.name} className="tb-zone-tag" style={{ left: `${z.tag.x}%`, top: `${z.tag.y}%` }}>{z.name}</span>)}
      {tables.map(t => {
       const spot = SPOTS[t.label];
       if (!spot) return null;
       const state = fresh ? t.state : 'idle';
       const isPicked = picked !== 'auto' && picked?.id === t.id;
       return <button key={t.id} type="button" disabled={state !== 'free'} aria-pressed={isPicked} onClick={() => choose(t.id)}
        aria-label={`Table ${t.label}, ${t.area}, ${t.seats} seats, ${isPicked ? 'selected' : STATE_TEXT[state]}`}
        className={`tb-table ${spot.shape}${spot.stools ? ' stools' : ''} ${isPicked ? 'is-picked' : `is-${state}`}`}
        style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.w}cqw`, height: `${spot.h}cqw` }}>
        <span className="tb-shadow"/>
        {isPicked && <span className="tb-ring"/>}
        {spot.sofa ? <><span className="tb-sofa low"/><span className="tb-sofa"/></> : chairsFor(spot, t.seats).map((c, i) => <span key={i} className="tb-chair" style={{ transform: `translate(${c.dx}cqw, ${c.dy}cqw) rotate(${c.a}deg) translateZ(1cqw)` }}><span className="tb-chair-back"/></span>)}
        <span className="tb-top under"/><span className="tb-top"/><span className="tb-lamp"/>
        <span className="tb-tag"><b>{t.label}</b>{isPicked ? <i className="ok">✓</i> : state === 'taken' ? <i className="no">✕</i> : null}</span>
       </button>;
      })}
      {LANTERNS.map((l, i) => <span key={i} className="tb-lantern" style={{ left: `${l.x}%`, top: `${l.y}%` }}/>)}
     </div>
     {!chosenTime && <p className="tb-hint">{!date ? 'Choose a date and time to see free tables' : 'Now choose a time'}</p>}
    </div>

    <div className="tb-tools">
     <button type="button" disabled={!d3} onClick={() => setSpin(s => s + 90)} aria-label="Rotate the room"><RotateCw size={18} aria-hidden/><span>Rotate</span></button>
     <button type="button" onClick={() => setZoom(z => Math.min(2.2, z * 1.25))} aria-label="Zoom in"><ZoomIn size={18} aria-hidden/><span>Zoom in</span></button>
     <button type="button" onClick={() => setZoom(z => Math.max(0.7, z / 1.25))} aria-label="Zoom out"><ZoomOut size={18} aria-hidden/><span>Zoom out</span></button>
     <button type="button" onClick={resetView} aria-label="Reset view"><LocateFixed size={18} aria-hidden/><span>Reset</span></button>
     {d3 && <span className="tb-drag"><Hand size={16} aria-hidden/> Drag to turn</span>}
     <div className="tb-modes" role="group" aria-label="View"><button type="button" aria-pressed={!d3} onClick={() => setMode('d2')}>2D</button><button type="button" aria-pressed={d3} onClick={() => setMode('d3')}>3D</button></div>
    </div>
    <ul className="tb-legend" aria-label="Key">
     <li><i className="free"/>Free</li><li><i className="picked"/>Your table</li><li><i className="taken"/>Taken</li><li><i className="off"/>Not for {guests}</li>
    </ul>
    {chosenTime && fresh && biggest > 0 && guests > biggest && <p className="tb-alert">For groups over {biggest}, please call us and we’ll set up a table.</p>}

    {picked && current === 'pick' && <div className="tb-bar"><div><b>{pickedName}</b><span>{guests} guests · {chosenTime}</span></div><button type="button" onClick={toDetails}>Continue</button></div>}
   </div>

   <aside className="tb-panel" ref={panelRef} aria-live="polite">
    {current === 'details' && picked ? <form onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); start(async () => { try { const next = await requestBooking(data); setResult(next); if (next.error) setAttempt(a => a + 1); } catch { setResult({ error: 'We could not send your request. Please try again.' }); } }); }}>
     <h3>Your details</h3>
     <p className="tb-pick">{pickedName}</p>
     <p className="tb-sub">{dayLabel(date)} · {chosenTime} · {guests} {guests === 1 ? 'guest' : 'guests'}</p>
     <PreorderSummary/>
     <input type="hidden" name="date" value={date}/><input type="hidden" name="time" value={chosenTime}/><input type="hidden" name="guests" value={guests}/><input type="hidden" name="table" value={picked === 'auto' ? '' : picked.id}/>
     <label>Your name<input autoComplete="name" name="name" required maxLength={120} placeholder="Full name"/></label>
     <label>Phone number<input type="tel" autoComplete="tel" name="phone" required placeholder="Your contact number"/></label>
     <label>Anything we should know? (optional)<input name="notes" maxLength={300} placeholder="Allergies, a birthday…"/></label>
     <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="tb-trap"/>
     <button className="tb-primary" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Request this table'}</button>
     <button type="button" className="tb-link" onClick={() => setStep('pick')}>Change table</button>
     <p className="tb-note">We use your name and phone number only to manage this booking.</p>
    </form> : <>
     <h3>Your table</h3>
     {picked ? <><p className="tb-pick">{pickedName}</p><p className="tb-sub">{picked === 'auto' ? 'We’ll choose the best fit for your group.' : `${SPOTS[picked.label]?.view ?? picked.area} · ${picked.seats} seats`}</p></>
      : <p className="tb-sub">{!date ? 'Pick a date to begin.' : !chosenTime ? 'Now choose a time.' : !fresh ? 'Checking tables…' : free.length ? 'Tap a free table on the map.' : 'No tables free at this time. Try another time.'}</p>}
     <ul className="tb-facts">
      <li><CalendarDays size={18} aria-hidden/>{date ? dayLabel(date) : 'No date yet'}</li>
      <li><Clock size={18} aria-hidden/>{chosenTime || 'No time yet'}</li>
      <li><Users size={18} aria-hidden/>{guests} {guests === 1 ? 'guest' : 'guests'}</li>
     </ul>
     {picked && picked !== 'auto' && <div className={`tb-view ${SEA.includes(picked.area) ? 'sea' : 'room'}`}><span>The feel from your table</span></div>}
     <button type="button" className="tb-primary" disabled={!picked} onClick={toDetails}>Continue to details</button>
     {chosenTime && free.length > 0 && picked !== 'auto' && <button type="button" className="tb-link" onClick={() => choose('auto')}>No preference? Choose for me</button>}
     <p className="tb-note">Our team will confirm your reservation.</p>
    </>}
    {result.error && <p role="alert" className="tb-alert">{result.error}</p>}
   </aside>
  </div>
 </section>;
}
