'use client';
import { useEffect, useState, useTransition } from 'react';
import { MAX_PARTY, type TableOption } from '@/lib/booking-rules';
import { addStaffBooking, staffTables, staffTimes } from './actions';

type Table = { id: number; label: string; area: string; seats: number };
const field = 'mt-1 block w-full rounded border border-stone-300 px-2 py-1.5';
const stateName: Record<string, string> = { taken: 'taken', small: 'too small', idle: '' };

/** Staff add a phone booking (confirmed straight away) or seat a walk-in now. */
export function AddBooking({ date: startDate, time: startTime, tableId, tables }: { date: string; time: string; tableId: number | null; tables: Table[] }) {
 const [kind, setKind] = useState<'phone' | 'walkin'>('phone');
 const [date, setDate] = useState(startDate);
 const [time, setTime] = useState(startTime);
 const [party, setParty] = useState(2);
 const [table, setTable] = useState(tableId ? String(tableId) : '');
 const [times, setTimes] = useState<string[] | null>(null);
 const [options, setOptions] = useState<TableOption[] | null>(null);
 const [result, setResult] = useState<{ error?: string; reference?: string }>({});
 const [saving, start] = useTransition();

 useEffect(() => {
  let live = true;
  staffTimes(date).then(list => { if (!live) return; setTimes(list); setTime(t => list.includes(t) ? t : list[0] ?? ''); });
  return () => { live = false; };
 }, [date]);
 useEffect(() => {
  let live = true;
  if (kind === 'phone' && time) staffTables(date, time, party, null).then(list => { if (live) setOptions(list); });
  return () => { live = false; };
 }, [kind, date, time, party]);

 const phoneTables = kind === 'phone' && time ? options : null;
 return <form className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" action={form => start(async () => {
  const r = await addStaffBooking(form);
  setResult(r);
  if (r.reference) setTable('');
 })}>
  <fieldset className="flex gap-2 sm:col-span-2 lg:col-span-4" aria-label="Type of booking">
   {([['phone', 'Phone booking'], ['walkin', 'Walk-in, seat now']] as const).map(([value, text]) => <label key={value} className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm ${kind === value ? 'border-[var(--crimson)] bg-[var(--crimson)] text-white' : 'border-stone-300'}`}>
    <input type="radio" name="kind" value={value} checked={kind === value} onChange={() => { setKind(value); setResult({}); }} className="sr-only"/>{text}
   </label>)}
  </fieldset>

  {kind === 'phone' && <>
   <label className="text-sm">Date<input type="date" name="date" required value={date} onChange={e => setDate(e.target.value)} className={field}/></label>
   <label className="text-sm">Time<select name="time" required value={time} onChange={e => setTime(e.target.value)} disabled={!times} className={field}>
    {times && !times.length && <option value="">Closed or no times left</option>}
    {times?.map(t => <option key={t} value={t}>{t}</option>)}
   </select></label>
  </>}
  <label className="text-sm">Guests<select name="guests" value={party} onChange={e => setParty(Number(e.target.value))} className={field}>
   {Array.from({ length: MAX_PARTY }, (_, i) => i + 1).map(n => <option key={n} value={n}>{n}</option>)}
  </select></label>
  <label className="text-sm">Table<select name="table" value={table} onChange={e => setTable(e.target.value)} required={kind === 'walkin'} className={field}>
   <option value="">{kind === 'walkin' ? 'Choose a table' : 'Best free table'}</option>
   {(phoneTables ?? tables.map(t => ({ ...t, state: 'idle' as const }))).map(t => <option key={t.id} value={t.id} disabled={t.state === 'taken' || t.state === 'small'}>
    {t.label} · {t.area} · {t.seats} seats{stateName[t.state] ? ` (${stateName[t.state]})` : ''}
   </option>)}
  </select></label>
  <label className="text-sm">Name<input name="name" maxLength={120} required={kind === 'phone'} placeholder={kind === 'walkin' ? 'Walk-in' : ''} className={field}/></label>
  <label className="text-sm">Phone<input name="phone" type="tel" inputMode="tel" required={kind === 'phone'} placeholder={kind === 'walkin' ? 'Optional' : '+971…'} className={field}/></label>
  <label className="text-sm sm:col-span-2">Note<input name="notes" maxLength={300} placeholder="Birthday, high chair…" className={field}/></label>
  <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
   <button disabled={saving} className="rounded bg-[var(--crimson)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving ? 'Saving…' : kind === 'walkin' ? 'Seat walk-in' : 'Add confirmed booking'}</button>
   {result.reference && <p role="status" className="text-sm text-emerald-800">Saved as {result.reference}.</p>}
   {result.error && <p role="alert" className="text-sm text-red-700">{result.error}</p>}
  </div>
 </form>;
}
