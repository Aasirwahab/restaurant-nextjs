'use client';
import { useState, useTransition } from 'react';
import { setRole } from './actions';

export function RoleSelect({ userId, name, role }: { userId: string; name: string; role: string }) {
 const [pending, start] = useTransition();
 const [error, setError] = useState<string>();
 return <div>
  <select aria-label={`Role for ${name}`} defaultValue={role} disabled={pending} className="rounded border border-stone-300 bg-white px-2 py-1"
   onChange={e => { const next = e.currentTarget.value; const select = e.currentTarget; start(async () => { const result = await setRole(userId, next); setError(result.error); if (result.error) select.value = role; }); }}>
   <option value="">No access</option><option value="staff">Staff</option><option value="owner">Owner</option>
  </select>
  {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
 </div>;
}
