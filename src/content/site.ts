export const site = {
  name: 'The Wok', description: 'Chinese kitchen by the sea. Hand-folded dim sum, fierce wok fire, slow roasts, and cocktails worth staying for.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
};
/** Menu data comes from the database (src/lib/menu.ts). Prices are in fils: 1 AED = 100 fils. */
export type Dish = { id: string; name: string; category: string; price: number; description: string; image: string; tag: string };
export type Menu = { categories: string[]; dishes: Dish[] };
export const photo = (id: string) => id.startsWith('/') ? id : `https://images.unsplash.com/${id === 'photo-1513558161293-cdaf765edfd7' ? 'photo-1470337458703-46ad1756a187' : id}?auto=format&fit=crop&w=1200&q=80`;
export const money = (fils: number) => `AED ${(fils / 100).toLocaleString('en-AE', { maximumFractionDigits: 2 })}`;
export const cocktails = [
  { name: 'Lychee after dark', note: 'Lychee · vodka · jasmine', image: 'photo-1513558161293-cdaf765edfd7' },
  { name: 'Sichuan sunset', note: 'Tequila · pink grapefruit · pepper', image: 'photo-1470337458703-46ad1756a187' },
  { name: 'The coastal negroni', note: 'Gin · bitter orange · sea salt', image: 'photo-1513558161293-cdaf765edfd7' },
];
