'use server';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { sql } from '@/lib/db';
import { requireRole } from '@/lib/staff';
import { IMAGE_PATTERN } from '@/lib/admin-menu';

export type FormState = { error?: string };
const pgCode = (e: unknown) => (e as { code?: string })?.code;
const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim();
const slugify = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

/** Create (no original_id) or update a dish. Owner only. */
export async function saveMenuItem(_: FormState, form: FormData): Promise<FormState> {
  await requireRole('owner');
  const originalId = text(form, 'original_id');
  const name = text(form, 'name');
  const id = originalId || slugify(text(form, 'id') || name);
  const categoryId = Number(text(form, 'category_id'));
  const price = text(form, 'price');
  const description = text(form, 'description');
  const tag = text(form, 'tag');
  const image = text(form, 'image');
  const sortOrder = Number(text(form, 'sort_order') || 0);
  const available = form.get('is_available') === 'on';

  if (!name || name.length > 80) return { error: 'Enter a name of up to 80 characters.' };
  if (!/^[a-z0-9-]{1,40}$/.test(id)) return { error: 'The web ID can only use lowercase letters, numbers and hyphens.' };
  if (!Number.isInteger(categoryId)) return { error: 'Choose a category.' };
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(price)) return { error: 'Enter a price in AED, for example 42 or 42.50.' };
  if (description.length > 400) return { error: 'Keep the description under 400 characters.' };
  if (tag.length > 40) return { error: 'Keep the tag under 40 characters.' };
  if (!IMAGE_PATTERN.test(image) || image.includes('..')) return { error: 'Image must be a path like /images/dishes/name.webp or an Unsplash id like photo-123abc.' };
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 999) return { error: 'Sort order must be a whole number from 0 to 999.' };
  const priceFils = Math.round(Number(price) * 100);

  try {
    if (originalId) {
      const rows = await sql`update menu_items set name=${name}, category_id=${categoryId}, price_fils=${priceFils}, description=${description},
        tag=${tag}, image=${image}, sort_order=${sortOrder}, is_available=${available}, updated_at=now() where id=${originalId} returning id`;
      if (!rows.length) return { error: 'This dish no longer exists.' };
    } else {
      await sql`insert into menu_items (id, category_id, name, description, price_fils, image, tag, is_available, sort_order)
        values (${id}, ${categoryId}, ${name}, ${description}, ${priceFils}, ${image}, ${tag}, ${available}, ${sortOrder})`;
    }
  } catch (e) {
    if (pgCode(e) === '23505') return { error: `A dish with the web ID "${id}" already exists. Choose another.` };
    if (pgCode(e) === '23503') return { error: 'That category no longer exists.' };
    throw e;
  }
  updateTag('menu');
  redirect('/admin/menu');
}

/** Mark a dish sold out or back on. Owner and staff. */
export async function setAvailability(id: string, available: boolean) {
  await requireRole('owner', 'staff');
  await sql`update menu_items set is_available=${available}, updated_at=now() where id=${id}`;
  updateTag('menu');
}

/** Delete a dish that has never been ordered. Owner only. */
export async function deleteMenuItem(id: string): Promise<FormState> {
  await requireRole('owner');
  try {
    await sql`delete from menu_items where id=${id}`;
  } catch (e) {
    if (pgCode(e) === '23503') return { error: 'This dish appears in past orders, so it cannot be deleted. Mark it unavailable instead.' };
    throw e;
  }
  updateTag('menu');
  redirect('/admin/menu');
}
