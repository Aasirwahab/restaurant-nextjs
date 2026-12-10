'use client';

import Image from 'next/image';
import { dishes, money, photo } from '@/content/site';

const cravings = [
 {name:'Dim sum',category:'Dim sum',image:dishes[2].image},
 {name:'From the wok',category:'From the wok',image:dishes[1].image},
 {name:'Roast',category:'Roast',image:dishes[3].image},
 {name:'Noodles',category:'Noodles & rice',image:dishes[7].image},
 {name:'Rice',category:'Noodles & rice',image:dishes[4].image},
 {name:'Cocktails',href:'#cocktails',image:'photo-1470337458703-46ad1756a187'},
 {name:'Something sweet',category:'Something sweet',image:dishes[5].image},
];

export function CravingNavigation(){
 return <nav className="craving-navigation" aria-label="Choose by craving"><div className="craving-title"><span lang="zh">菜单</span><p>Choose by <em>craving</em></p></div><div className="craving-rail">{cravings.map((item,i)=>{
 const matching=dishes.filter(d=>d.category===item.category);
 const starting=matching.length?Math.min(...matching.map(d=>d.price)):null;
 return <a key={item.name} href={item.href||'#table'} onClick={()=>{if(item.category)window.dispatchEvent(new CustomEvent('wok-category',{detail:item.category}));}}><span className="craving-number">{String(i+1).padStart(2,'0')}</span><span className="craving-photo"><Image src={photo(item.image)} alt="" fill sizes="(max-width:700px) 96px, 110px"/></span><strong>{item.name}</strong><small>{starting?`From ${money(starting)}`:'Explore the bar'}</small></a>;
 })}</div></nav>;
}
