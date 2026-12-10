'use client';
import { useTransition } from 'react';
import { setAvailability } from './actions';

export function AvailabilityToggle({ id, name, available }: { id: string; name: string; available: boolean }) {
 const [pending, start] = useTransition();
 return <label className="inline-flex cursor-pointer items-center gap-2">
  <input type="checkbox" className="size-4 accent-[var(--crimson)]" checked={available} disabled={pending} aria-label={`${name} is on the menu`} onChange={e => { const next = e.currentTarget.checked; start(() => setAvailability(id, next)); }}/>
  <span className={available ? 'text-green-700' : 'text-stone-500'}>{pending ? 'Saving…' : available ? 'Available' : 'Sold out'}</span>
 </label>;
}
