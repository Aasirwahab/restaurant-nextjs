'use client';
import { useActionState, useState, useTransition } from 'react';
import { cancelInvite, inviteStaff, type InviteState } from './actions';

const field = 'mt-1 block w-full rounded border border-stone-300 bg-white px-3 py-2';

export function InviteForm() {
 const [state, action, sending] = useActionState<InviteState, FormData>(inviteStaff, {});
 return <form action={action} className="mb-6 flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow-sm">
  <label className="min-w-60 flex-1 font-medium">Email<input name="email" type="email" required autoComplete="off" className={field}/></label>
  <label className="font-medium">Role<select name="role" className={field}><option value="staff">Staff</option><option value="owner">Owner</option></select></label>
  <button disabled={sending} className="rounded bg-[var(--crimson)] px-5 py-2 font-semibold text-white">{sending ? 'Sending…' : 'Invite'}</button>
  <p role="status" className={`w-full text-sm ${state.error ? 'text-red-700' : 'text-green-700'}`}>{state.error ?? (state.sent && `Invitation sent to ${state.sent}.`)}</p>
 </form>;
}

export function CancelInvite({ id, email }: { id: string; email: string }) {
 const [pending, start] = useTransition();
 const [error, setError] = useState<string>();
 return <>
  <button type="button" disabled={pending} className="ml-auto text-red-700 hover:underline" onClick={() => {
   if (!confirm(`Cancel the invitation for ${email}?`)) return;
   start(async () => setError((await cancelInvite(id)).error));
  }}>{pending ? 'Cancelling…' : 'Cancel invitation'}</button>
  {error && <p role="alert" className="w-full text-xs text-red-700">{error}</p>}
 </>;
}
