import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getAdminMenu } from '@/lib/admin-menu';
import { staffWithRole } from '@/lib/staff';
import { money, photo } from '@/content/site';
import { AvailabilityToggle } from './availability-toggle';

export const metadata: Metadata = { title: 'Menu' };
export default async function AdminMenuPage() {
 const staff = await staffWithRole('owner', 'staff');
 if (!staff) return null;
 const { items } = await getAdminMenu();
 const owner = staff.role === 'owner';
 return <>
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
   <div><h1 className="text-2xl font-bold">Menu</h1><p className="text-sm text-stone-600">{items.length} dishes. Changes appear on the website straight away.{owner ? '' : ' Staff can mark dishes sold out; the owner edits dishes.'}</p></div>
   {owner && <Link href="/admin/menu/new" className="rounded bg-[var(--crimson)] px-4 py-2 font-semibold text-white">Add a dish</Link>}
  </div>
  <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
   <table className="w-full min-w-[640px] text-left text-sm">
    <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500"><tr><th className="p-3">Dish</th><th className="p-3">Category</th><th className="p-3 text-right">Price</th><th className="p-3">On the menu</th>{owner && <th className="p-3"><span className="sr-only">Edit</span></th>}</tr></thead>
    <tbody>{items.map(item => <tr key={item.id} className="border-b border-stone-100 last:border-0">
     <td className="p-3"><div className="flex items-center gap-3"><div className="relative size-12 shrink-0 overflow-hidden rounded bg-stone-200"><Image src={photo(item.image)} alt="" fill sizes="48px" className="object-cover"/></div><div><div className="font-semibold">{item.name}</div><div className="text-xs text-stone-500">{item.id}</div></div></div></td>
     <td className="p-3">{item.category}</td>
     <td className="p-3 text-right tabular-nums">{money(item.price_fils)}</td>
     <td className="p-3"><AvailabilityToggle id={item.id} name={item.name} available={item.is_available}/></td>
     {owner && <td className="p-3 text-right"><Link href={`/admin/menu/${item.id}`} className="font-medium text-[var(--crimson)] hover:underline">Edit</Link></td>}
    </tr>)}</tbody>
   </table>
  </div>
 </>;
}
