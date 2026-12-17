import 'server-only';
import { brandedDish, categoryName } from './menu-brand';
import { sql } from './db';

export type AdminMenuItem = {
  id: string; name: string; category_id: number; category: string; price_fils: number;
  description: string; image: string; tag: string; is_available: boolean; sort_order: number;
};
export type Category = { id: number; name: string };

/** Every menu item, including unavailable ones. Not cached: admin always sees live data. */
export async function getAdminMenu() {
  const [items, categories] = await Promise.all([
    sql`select m.id, m.name, m.category_id, c.name as category, m.price_fils, m.description, m.image, m.tag, m.is_available, m.sort_order
        from menu_items m join categories c on c.id = m.category_id
        order by c.sort_order, m.sort_order, m.name`,
    sql`select id, name from categories order by sort_order, id`,
  ]);
  return { items: (items as AdminMenuItem[]).map(brandedDish), categories: (categories as Category[]).map(c => ({...c, name:categoryName(c.name)})) };
}

export async function getAdminMenuItem(id: string) {
  const rows = await sql`select m.id, m.name, m.category_id, c.name as category, m.price_fils, m.description, m.image, m.tag, m.is_available, m.sort_order
    from menu_items m join categories c on c.id = m.category_id where m.id = ${id}`;
  return rows[0] ? brandedDish(rows[0] as AdminMenuItem) : null;
}

/** Images must be a file in public/images or an Unsplash photo id, the two sources next/image allows. */
export const IMAGE_PATTERN = /^(\/images\/[\w./-]+\.(webp|png|jpe?g|avif)|photo-[\w-]+)$/;
