import 'server-only';
import { brandedDish, categoryName } from './menu-brand';
import { unstable_cache } from 'next/cache';
import { sql } from './db';
import type { Dish, Menu } from '@/content/site';

/** Available menu items, cached and invalidated with revalidateTag('menu'). */
export const getMenu = unstable_cache(async (): Promise<Menu> => {
  const [categoryRows, dishRows] = await Promise.all([
    sql`select name from categories order by sort_order, id`,
    sql`select m.id, m.name, c.name as category, m.price_fils as price, m.description, m.image, m.tag
        from menu_items m join categories c on c.id = m.category_id
        where m.is_available
        order by m.sort_order, m.name`,
  ]);
  return {
    categories: ['All dishes', ...categoryRows.map(row => categoryName(row.name as string))],
    dishes: (dishRows as Dish[]).map(brandedDish),
  };
}, ['loomi-menu'], { tags: ['menu'], revalidate: 300 });
