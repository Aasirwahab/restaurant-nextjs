import Image from 'next/image';
import Link from 'next/link';
import { Booking } from '@/components/experience';
import { RotatingHero } from '@/components/rotating-hero';
import { TableExperience, MenuBook, CocktailReel, DiningStrips, BarNights, FireSteam } from '@/components/reference-scenes';
import { dishes, photo, money } from '@/content/site';

export const metadata = { alternates: { canonical: '/' } };
export default function Home() {
 return <main id="main">
  <RotatingHero/>
  <div className="ticker"><span>Hand-folded every morning</span>✦<span>Fierce fire. Honest ingredients.</span>✦<span>Dim sum & good company</span>✦<span>See you by the sea</span></div>
  <TableExperience/>
  <section className="reference-kitchen section" id="kitchen">
   <div className="kitchen"><Image src={photo('photo-1552566626-52f8b828add9')} alt="Warm restaurant interior set for an evening of dining" fill sizes="100vw"/><div><p className="eyebrow">The kitchen</p><h2>Clean flavours. Fierce fire.<br/>Honest ingredients.</h2><p>A seasoned wok. A hot flame. Ingredients that speak for themselves.</p><Link href="/menu" className="button yellow">See the menu ↗</Link></div></div>
   <div className="feast-cards">{[{name:'Dim sum party box',dish:dishes[2],tag:"Chef’s pick"},{name:'Roast duck feast',dish:dishes[3],tag:'Signature'},{name:'Wok & spritz for two',dish:dishes[1],tag:'Date night'},{name:'Sunset table for six',dish:dishes[4],tag:'Together'}].map(c=><Link href="/menu" key={c.name}><div><Image src={photo(c.dish.image)} alt={c.dish.name} fill sizes="(max-width:700px) 70vw, 25vw"/><span>{c.tag}</span></div><h3>{c.name}</h3><p>Explore the dishes for your table</p><strong>From {money(c.dish.price)}</strong></Link>)}</div>
  </section>
  <DiningStrips/>
  <MenuBook/>
  <Booking/>
  <CocktailReel/>
  <section className="offer section"><span>点心</span><div><p className="eyebrow">A slower kind of weekend</p><h2>One more basket.<br/>One more story.</h2><p>Hand-folded dim sum. Tea that keeps coming.<br/>Explore the dishes that make a long lunch.</p><Link href="/menu" className="button crimson">Find your favourites ↗</Link></div></section>
  <BarNights/>
  <FireSteam/>
 </main>;
}
