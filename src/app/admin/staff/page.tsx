import type { Metadata } from 'next';
import { clerkClient } from '@clerk/nextjs/server';
import { isRole, staffWithRole } from '@/lib/staff';
import { RoleSelect } from './role-select';

export const metadata: Metadata = { title: 'Staff' };
export default async function StaffPage() {
 if (!await staffWithRole('owner')) return <p>Only the owner can manage staff.</p>;
 const client = await clerkClient();
 const { data: users } = await client.users.getUserList({ limit: 100, orderBy: '-created_at' });
 return <>
  <h1 className="text-2xl font-bold">Staff</h1>
  <p className="mb-6 text-sm text-stone-600">New team members sign up at <strong>/sign-in</strong>, then appear here with no access until you give them a role. Staff can see the admin and mark dishes sold out. Owners can also edit the menu and manage staff.</p>
  <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
   <table className="w-full min-w-[520px] text-left text-sm">
    <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th></tr></thead>
    <tbody>{users.map(user => { const email = user.primaryEmailAddress?.emailAddress ?? ''; const name = user.fullName || email; const role = isRole(user.publicMetadata.role) ? user.publicMetadata.role : '';
     return <tr key={user.id} className="border-b border-stone-100 last:border-0"><td className="p-3 font-medium">{name}</td><td className="p-3">{email}</td><td className="p-3"><RoleSelect userId={user.id} name={name} role={role}/></td></tr>; })}</tbody>
   </table>
  </div>
 </>;
}
