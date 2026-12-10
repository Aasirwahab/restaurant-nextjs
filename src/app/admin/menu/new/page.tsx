import type { Metadata } from 'next';
import { getAdminMenu } from '@/lib/admin-menu';
import { staffWithRole } from '@/lib/staff';
import { MenuItemForm } from '../menu-item-form';

export const metadata: Metadata = { title: 'Add a dish' };
export default async function NewMenuItemPage() {
 if (!await staffWithRole('owner')) return <p>Only the owner can add dishes.</p>;
 const { categories } = await getAdminMenu();
 return <><h1 className="mb-6 text-2xl font-bold">Add a dish</h1><MenuItemForm categories={categories}/></>;
}
