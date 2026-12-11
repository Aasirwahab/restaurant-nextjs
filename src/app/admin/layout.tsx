import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ClerkProvider, SignOutButton, UserButton } from '@clerk/nextjs';
import { sql } from '@/lib/db';
import { getStaff } from '@/lib/staff';

export const metadata: Metadata = { title: { default: 'Admin', template: '%s · Admin | The Wok' }, robots: { index: false } };

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 const staff = await getStaff();
 if (!staff) redirect('/sign-in');
 const waiting = staff.role ? Number((await sql`select count(*)::int as n from bookings where status = 'pending' and booking_at > now() - interval '2 hours'`)[0].n) : 0;
 return <ClerkProvider><div className="min-h-screen bg-stone-100 text-stone-900">
  <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-stone-200 bg-white px-4 py-3 sm:px-8">
   <Link href="/admin" className="text-lg font-bold text-[var(--crimson)]">The Wok · Admin</Link>
   {staff.role && <nav className="flex gap-4 text-sm font-medium" aria-label="Admin">
    <Link href="/admin/bookings" className="hover:underline">Bookings{waiting > 0 && <span className="ml-1.5 rounded-full bg-[var(--crimson)] px-2 py-0.5 text-xs font-bold text-white" aria-label={`${waiting} waiting`}>{waiting}</span>}</Link>
    <Link href="/admin/menu" className="hover:underline">Menu</Link>
    {staff.role === 'owner' && <Link href="/admin/staff" className="hover:underline">Staff</Link>}
    <Link href="/" className="text-stone-500 hover:underline">View site ↗</Link>
   </nav>}
   <div className="ml-auto flex items-center gap-3 text-sm"><span className="hidden sm:inline text-stone-500">{staff.name} · {staff.role ?? 'no role'}</span><UserButton/></div>
  </header>
  <main id="main" className="mx-auto max-w-6xl p-4 sm:p-8">
   {staff.role ? children : <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow-sm">
    <h1 className="text-xl font-bold">No access yet</h1>
    <p className="mt-2 text-stone-600">You are signed in as {staff.email}, but this account has no staff role. Ask the owner to give you access on the Staff page.</p>
    <SignOutButton><button className="mt-4 rounded bg-stone-900 px-4 py-2 text-white">Sign out</button></SignOutButton>
   </div>}
  </main>
 </div></ClerkProvider>;
}
