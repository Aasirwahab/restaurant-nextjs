import type { Metadata } from 'next';
import { clerkClient } from '@clerk/nextjs/server';
import { isRole, staffWithRole } from '@/lib/staff';
import { RoleSelect } from './role-select';
import { CancelInvite, InviteForm } from './invite';

export const metadata: Metadata = { title: 'Staff' };
export default async function StaffPage() {
 if (!await staffWithRole('owner')) return <p>Only the owner can manage staff.</p>;
 const client = await clerkClient();
 const [{ data: users }, { data: invites }] = await Promise.all([
  client.users.getUserList({ limit: 100, orderBy: '-created_at' }),
  client.invitations.getInvitationList({ status: 'pending', limit: 100 }),
 ]);
 return <>
  <h1 className="text-2xl font-bold">Staff</h1>
  <p className="mb-6 text-sm text-stone-600">Invite new team members by email. They get the role you choose when they join. Staff can see the admin and mark dishes sold out. Owners can also edit the menu and manage staff.</p>
  <InviteForm/>
  {invites.length > 0 && <section className="mb-6 rounded-lg bg-white p-4 shadow-sm">
   <h2 className="mb-2 font-bold">Waiting to join</h2>
   <ul className="divide-y divide-stone-100 text-sm">{invites.map(invite => <li key={invite.id} className="flex flex-wrap items-center gap-3 py-2">
    <span className="font-medium">{invite.emailAddress}</span>
    <span className="text-stone-500">{isRole(invite.publicMetadata?.role) ? invite.publicMetadata.role : 'no role'}</span>
    <CancelInvite id={invite.id} email={invite.emailAddress}/>
   </li>)}</ul>
  </section>}
  <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
   <table className="w-full min-w-[520px] text-left text-sm">
    <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th></tr></thead>
    <tbody>{users.map(user => { const email = user.primaryEmailAddress?.emailAddress ?? ''; const name = user.fullName || email; const role = isRole(user.publicMetadata.role) ? user.publicMetadata.role : '';
     return <tr key={user.id} className="border-b border-stone-100 last:border-0"><td className="p-3 font-medium">{name}</td><td className="p-3">{email}</td><td className="p-3"><RoleSelect userId={user.id} name={name} role={role}/></td></tr>; })}</tbody>
   </table>
  </div>
 </>;
}
