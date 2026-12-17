import type { Metadata } from 'next';
import { MenuBuilder } from '@/components/experience';
export const metadata: Metadata = {title:'Our Menu',description:'Explore chicken machboos, lamb ouzi, grilled prawns and date luqaimat at Loomi.',alternates:{canonical:'/menu'}};
export default function Menu(){return <main id="main" className="menu-page section"><p className="eyebrow">Warm spices. Fierce fire.</p><h1>The menu.</h1><p className="menu-intro">Cooked to order. Made to share. Find your favourites.</p><MenuBuilder full/><p className="allergen-note">Prices and dishes are concept content from the supplied brief and must be confirmed before launch. Please contact the restaurant about allergens and dietary requirements.</p></main>;}
