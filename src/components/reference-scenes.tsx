'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { money, photo } from '@/content/site';
import { useMenu } from './menu-context';
import { useTableOrder } from './table-order';
function tablePosition(i:number,total:number){
 if(total===1)return{x:50,y:50};
 if(total===2)return{x:i===0?32:68,y:50};
 if(total===3)return[{x:50,y:29},{x:30,y:66},{x:70,y:66}][i];
 const angle=(i*360/total-90)*Math.PI/180;return{x:Number((50+31*Math.cos(angle)).toFixed(3)),y:Number((50+31*Math.sin(angle)).toFixed(3))};
}

export function TableExperience() {
 const {dishes,categories}=useMenu();
 const [category,setCategory]=useState('Dim sum');
 useEffect(()=>{function choose(event:Event){const next=(event as CustomEvent<string>).detail;if(categories.includes(next))setCategory(next);}window.addEventListener('wok-category',choose);return()=>window.removeEventListener('wok-category',choose);},[categories]);
 const {order,update,clear}=useTableOrder();
 const selected=dishes.filter(d=>order[d.id]>0);
 const count=selected.reduce((sum,d)=>sum+order[d.id],0);
 const total=selected.reduce((sum,d)=>sum+d.price*order[d.id],0);
 return <section className="reference-table section" id="table"><div className="table-preview"><div className="sharing-table" data-count={selected.length}>{!selected.length&&<div className="table-empty-message"><span>食</span><p>Your table is waiting.</p><small>Add a few favourites to begin.</small></div>}{selected.map((d,i)=><div className="sharing-plate" data-table-dish={d.id} key={d.id} style={{left:`${tablePosition(i,selected.length).x}%`,top:`${tablePosition(i,selected.length).y}%`}}><Image src={photo(d.image)} alt={d.name} fill sizes="(max-width:700px) 22vw, 12vw"/>{order[d.id]>0&&<span>×{order[d.id]}</span>}<button className="table-plate-remove" aria-label={`Remove one ${d.name} from your table`} onClick={()=>update(d.id,-1)}>−</button></div>)}</div><p>Something for everyone. A little of everything.</p></div><div className="table-dishes"><p className="eyebrow">Your people. Your favourites.</p><h2 tabIndex={-1}>Set your own <br/>table.</h2><div className="tabs">{categories.slice(1).map(c=><button key={c} className={c===category?'selected':''} aria-pressed={c===category} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="dish-rows">{dishes.filter(d=>d.category===category).map(d=><article key={d.id}><div className="dish-thumb"><Image src={photo(d.image)} alt="" fill sizes="80px"/></div><div><h3>{d.name}</h3><p>{d.description}</p></div>{order[d.id]>0&&<span className="table-card-count" aria-label={`${order[d.id]} selected`}>{order[d.id]}</span>}<strong>{money(d.price)}</strong><button aria-label={`Add ${d.name} to table`} onClick={()=>update(d.id,1)}>+</button></article>)}</div><Link href="/menu" className="text-link">Explore every dish ↗</Link></div><aside className="paper-ticket"><div><p>{count} items</p><h3>Your table</h3>{count>0&&<button onClick={clear}>Clear table</button>}</div><ul aria-live="polite">{selected.length?selected.map(d=><li key={d.id}><span>{order[d.id]} × {d.name}</span><strong>{money(d.price*order[d.id])}</strong><button aria-label={`Remove ${d.name} from table`} onClick={()=>update(d.id,-1)}>−</button></li>):<li className="empty-ticket">Choose a few favourites.<br/>A good evening starts here.</li>}</ul><div className="ticket-total"><span>Total</span><strong>{money(total)}</strong></div><a className="button yellow" href="#booking" onClick={()=>{sessionStorage.setItem('wok-preorder',JSON.stringify({items:selected.map(d=>`${order[d.id]} × ${d.name}`),total}));window.dispatchEvent(new Event('wok-order'));}}>Order with my booking ↗</a></aside><div className="mobile-table-total"><div><span>Total</span><strong aria-live="polite">{money(total)}</strong></div><a className="button yellow" href="#booking">Order with my booking <span aria-hidden="true">↗</span></a></div></section>;
}

export { MenuBook } from './menu-book';

export { CocktailReel, BarNights, FireSteam } from './bar-scenes';

const strips=[{name:'Roast duck',image:'/images/dishes/cantonese-roast-duck.webp'},{name:'Dim sum',image:'/images/dishes/truffle-bao.webp'},{name:'From the wok',image:'/images/dishes/kung-pao-prawns.webp'},{name:'Noodles & rice',image:'/images/dishes/xo-prawn-rice.webp'},{name:'The bar',image:'photo-1513558161293-cdaf765edfd7'},{name:'Long tables',image:'photo-1517248135467-4c7edcad34c4'}];
export function DiningStrips(){const [active,setActive]=useState(1);return <section className="section reference-dining"><p className="eyebrow">Food & drinks</p><h2>Dining at The Wok.</h2><p>A concise kitchen menu. Honest plates. A seat for everyone.</p><div className="expanding-strips">{strips.map((s,i)=><button key={s.name} className={active===i?'expanded':''} aria-expanded={active===i} onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onClick={()=>setActive(i)}><Image src={photo(s.image)} alt="" fill sizes="(max-width:700px) 90vw, 45vw"/><span>{s.name}</span></button>)}</div></section>;}


export function PreorderSummary(){const {dishes}=useMenu();const {order}=useTableOrder();const selected=dishes.filter(d=>order[d.id]>0);const total=selected.reduce((sum,d)=>sum+order[d.id]*d.price,0);return selected.length?<aside className="preorder-summary"><strong>Your planned table · {money(total)}</strong><p>{selected.map(d=>`${order[d.id]} × ${d.name}`).join(' · ')}</p><small>This selection is saved in this tab. Dishes are not sent with your booking.</small></aside>:null;}
