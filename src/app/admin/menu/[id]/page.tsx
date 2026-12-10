import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAdminMenu, getAdminMenuItem } from '@/lib/admin-menu';
import { staffWithRole } from '@/lib/staff';
import { MenuItemForm } from '../menu-item-form';

export const metadata: Metadata = { title: 'Edit dish' };
export default async function EditMenuItemPage({ params }: { params: Promise<{ id: string }> }) {
 if (!await staffWithRole('owner')) return <p>Only the owner can edit dishes.</p>;
 const { id } = await params;
 const [item, { categories }] = await Promise.all([getAdminMenuItem(id), getAdminMenu()]);
 if (!item) notFound();
 return <><h1 className="mb-6 text-2xl font-bold">Edit {item.name}</h1><MenuItemForm item={item} categories={categories}/></>;
}
