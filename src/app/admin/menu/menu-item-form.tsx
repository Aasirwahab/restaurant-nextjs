'use client';
import { useActionState, useTransition, useState } from 'react';
import Link from 'next/link';
import type { AdminMenuItem, Category } from '@/lib/admin-menu';
import { saveMenuItem, deleteMenuItem, type FormState } from './actions';

const field = 'mt-1 w-full rounded border border-stone-300 bg-white px-3 py-2';

export function MenuItemForm({ item, categories }: { item?: AdminMenuItem; categories: Category[] }) {
 const [state, action, saving] = useActionState<FormState, FormData>(saveMenuItem, {});
 const [deleteError, setDeleteError] = useState<string>();
 const [deleting, startDelete] = useTransition();
 const error = state.error || deleteError;
 return <form action={action} className="grid max-w-2xl gap-4 rounded-lg bg-white p-6 shadow-sm">
  {item && <input type="hidden" name="original_id" value={item.id}/>}
  <label className="font-medium">Name<input name="name" required maxLength={80} defaultValue={item?.name} className={field}/></label>
  {!item && <label className="font-medium">Web ID <span className="font-normal text-stone-500">(optional, made from the name if empty; cannot be changed later)</span><input name="id" pattern="[a-z0-9-]{1,40}" className={field} placeholder="e.g. salt-pepper-squid"/></label>}
  <div className="grid gap-4 sm:grid-cols-2">
   <label className="font-medium">Category<select name="category_id" required defaultValue={item?.category_id} className={field}>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
   <label className="font-medium">Price (AED)<input name="price" required inputMode="decimal" pattern="\d{1,5}(\.\d{1,2})?" defaultValue={item ? (item.price_fils / 100).toString() : ''} className={field} placeholder="42.50"/></label>
  </div>
  <label className="font-medium">Description<textarea name="description" maxLength={400} rows={3} defaultValue={item?.description} className={field}/></label>
  <div className="grid gap-4 sm:grid-cols-2">
   <label className="font-medium">Short tag<input name="tag" maxLength={40} defaultValue={item?.tag} className={field} placeholder="A little heat"/></label>
   <label className="font-medium">Sort order<input name="sort_order" type="number" min={0} max={999} defaultValue={item?.sort_order ?? 0} className={field}/></label>
  </div>
  <label className="font-medium">Image<input name="image" required defaultValue={item?.image} className={field} placeholder="/images/dishes/name.webp or photo-123abc"/><span className="mt-1 block text-sm font-normal text-stone-500">A file in public/images, or an Unsplash photo id. Photo uploads come in a later phase.</span></label>
  <label className="flex items-center gap-2 font-medium"><input type="checkbox" name="is_available" defaultChecked={item?.is_available ?? true} className="size-4 accent-[var(--crimson)]"/>Available on the menu</label>
  <p role="alert" className="text-sm text-red-700">{error}</p>
  <div className="flex flex-wrap items-center gap-3">
   <button disabled={saving || deleting} className="rounded bg-[var(--crimson)] px-5 py-2 font-semibold text-white">{saving ? 'Saving…' : item ? 'Save changes' : 'Add dish'}</button>
   <Link href="/admin/menu" className="px-3 py-2 text-stone-600 hover:underline">Cancel</Link>
   {item && <button type="button" disabled={saving || deleting} className="ml-auto px-3 py-2 text-red-700 hover:underline" onClick={() => {
    if (!confirm(`Delete ${item.name}? This cannot be undone.`)) return;
    startDelete(async () => { const result = await deleteMenuItem(item.id); setDeleteError(result?.error); });
   }}>{deleting ? 'Deleting…' : 'Delete dish'}</button>}
  </div>
 </form>;
}
