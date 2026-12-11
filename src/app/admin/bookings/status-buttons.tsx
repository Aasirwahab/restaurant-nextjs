'use client';
import { useState, useTransition } from 'react';
import { NEXT_STATUS, type Status } from '@/lib/booking-rules';
import { setBookingStatus } from './actions';

const label: Record<Status, string> = { pending: 'Pending', confirmed: 'Confirm', seated: 'Seat', completed: 'Complete', cancelled: 'Cancel', no_show: 'No-show' };

export function StatusButtons({ id, status, name }: { id: string; status: Status; name: string }) {
 const [pending, start] = useTransition();
 const [error, setError] = useState<string>();
 return <div className="flex flex-wrap gap-2">
  {NEXT_STATUS[status].map(next => <button key={next} type="button" disabled={pending} aria-label={`${label[next]}: ${name}`} className="rounded border border-stone-300 bg-white px-3 py-1 hover:bg-stone-100" onClick={() => {
   if ((next === 'cancelled' || next === 'no_show') && !confirm(`${label[next]} the booking for ${name}? This cannot be undone.`)) return;
   start(async () => setError((await setBookingStatus(id, status, next)).error));
  }}>{label[next]}</button>)}
  {error && <p role="alert" className="w-full text-xs text-red-700">{error}</p>}
 </div>;
}
