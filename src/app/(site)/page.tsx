import Image from 'next/image';
import Link from 'next/link';
import { Booking } from '@/components/booking';
import { CravingNavigation } from '@/components/craving-navigation';
import { FeaturedOffers } from '@/components/featured-offers';
import { RotatingHero } from '@/components/rotating-hero';
import { TableExperience, MenuBook, CocktailReel, DiningStrips, BarNights, FireSteam } from '@/components/reference-scenes';
import { photo, money } from '@/content/site';
import { getMenu } from '@/lib/menu';

export const metadata = { alternates: { canonical: '/' } };
export default async function Home() {
 const { dishes } = await getMenu();
 const feasts = [{name:'Machboos for the table',id:'bao',tag:"Chef’s pick"},{name:'Lamb ouzi feast',id:'duck',tag:'Signature'},{name:'Prawns & spritz for two',id:'prawns',tag:'Date night'},{name:'Sunset table for six',id:'rice',tag:'Together'}]
  .flatMap(c => { const dish = dishes.find(d => d.id === c.id); return dish ? [{...c, dish}] : []; });
 return <main id="main">
  <RotatingHero/>
  <TableExperience/>
  <CravingNavigation/>
  <section className="reference-kitchen section" id="kitchen">
   <div className="kitchen"><Image src={photo('photo-1552566626-52f8b828add9')} alt="Warm restaurant interior set for an evening of dining" fill sizes="100vw"/><div><p className="eyebrow">The kitchen</p><h2>Clean flavours. Fierce fire.<br/>Honest ingredients.</h2><p>Black lime in the rice, bezar on the grill and date syrup over warm luqaimat.</p><Link href="/menu" className="button yellow">See the menu ↗</Link></div></div>
   <div className="feast-cards">{feasts.map(c=><Link href="/menu" key={c.name}><div><Image src={photo(c.dish.image)} alt={c.dish.name} fill sizes="(max-width:700px) 70vw, 25vw"/><span>{c.tag}</span></div><h3>{c.name}</h3><p>Explore the dishes for your table</p><strong>From {money(c.dish.price)}</strong></Link>)}</div>
  </section>
  <DiningStrips/>
  <MenuBook/>
  <Booking/>
  <CocktailReel/>
  <FeaturedOffers/>
  <BarNights/>
  <FireSteam/>
 </main>;
}
