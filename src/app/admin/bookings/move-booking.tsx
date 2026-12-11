'use client';
import { useEffect, useState, useTransition } from 'react';
import type { TableOption } from '@/lib/booking-rules';
import { moveStaffBooking, staffTables, staffTimes } from './actions';

const field = 'mt-1 block rounded border border-stone-300 px-2 py-1';

/** Move one booking to another time or table. Only free tables (ignoring this booking itself) can be picked. */
export function MoveBooking({ id, name, party, date: startDate, time: startTime }: { id: string; name: string; party: number; date: string; time: string }) {
 const [open, setOpen] = useState(false);
 const [date, setDate] = useState(startDate);
 const [time, setTime] = useState(startTime);
 const [table, setTable] = useState('');
 const [times, setTimes] = useState<string[] | null>(null);
 const [options, setOptions] = useState<TableOption[] | null>(null);
 const [error, setError] = useState<string>();
 const [saving, start] = useTransition();

 useEffect(() => {
  if (!open) return;
  let live = true;
  staffTimes(date).then(list => { if (!live) return; setTimes(list); setTime(t => list.includes(t) ? t : list[0] ?? ''); });
  return () => { live = false; };
 }, [open, date]);
 useEffect(() => {
  if (!open || !time) return;
  let live = true;
  staffTables(date, time, party, id).then(list => { if (live) setOptions(list); });
  return () => { live = false; };
 }, [open, date, time, party, id]);

 if (!open) return <button type="button" onClick={() => setOpen(true)} aria-label={`Move: ${name}`} className="rounded border border-stone-300 bg-white px-3 py-1 hover:bg-stone-100">Move</button>;
 return <div className="flex w-full flex-wrap items-end gap-2 rounded bg-stone-50 p-2">
  <label className="text-xs">Date<input type="date" value={date} onChange={e => setDate(e.target.value)} className={field}/></label>
  <label className="text-xs">Time<select value={time} onChange={e => setTime(e.target.value)} disabled={!times} className={field}>
   {times && !times.length && <option value="">No times left</option>}
   {times?.map(t => <option key={t} value={t}>{t}</option>)}
  </select></label>
  <label className="text-xs">Table<select value={table} onChange={e => setTable(e.target.value)} className={field}>
   <option value="">Best free table</option>
   {options?.map(t => <option key={t.id} value={t.id} disabled={t.state !== 'free'}>{t.label} · {t.area} · {t.seats} seats{t.state === 'taken' ? ' (taken)' : t.state === 'small' ? ' (too small)' : ''}</option>)}
  </select></label>
  <button type="button" disabled={saving || !time} className="rounded bg-stone-900 px-3 py-1.5 text-white disabled:opacity-60" onClick={() => start(async () => {
   const r = await moveStaffBooking(id, date, time, table ? Number(table) : null);
   setError(r.error);
   if (!r.error) setOpen(false);
  })}>{saving ? 'Moving…' : 'Save move'}</button>
  <button type="button" onClick={() => { setOpen(false); setError(undefined); }} className="px-2 py-1.5 text-stone-600 hover:underline">Cancel</button>
  {error && <p role="alert" className="w-full text-xs text-red-700">{error}</p>}
 </div>;
}
