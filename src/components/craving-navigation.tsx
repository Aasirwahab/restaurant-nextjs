'use client';

import Image from 'next/image';
import { money, photo } from '@/content/site';
import { useMenu } from './menu-context';

const cravings = [
 {name:'Dim sum',category:'Dim sum',image:'/images/dishes/truffle-bao.webp'},
 {name:'From the wok',category:'From the wok',image:'/images/dishes/kung-pao-prawns.webp'},
 {name:'Roast',category:'Roast',image:'/images/dishes/cantonese-roast-duck.webp'},
 {name:'Noodles',category:'Noodles & rice',image:'photo-1569718212165-3a8278d5f624'},
 {name:'Rice',category:'Noodles & rice',image:'/images/dishes/xo-prawn-rice.webp'},
 {name:'Cocktails',href:'#cocktails',image:'photo-1470337458703-46ad1756a187'},
 {name:'Something sweet',category:'Something sweet',image:'photo-1488477181946-6428a0291777'},
];

export function CravingNavigation(){
 const {dishes}=useMenu();
 return <nav className="craving-navigation" aria-label="Choose by craving"><div className="craving-title"><span lang="zh">菜单</span><p>Choose by <em>craving</em></p></div><div className="craving-rail">{cravings.map((item,i)=>{
 const matching=dishes.filter(d=>d.category===item.category);
 const starting=matching.length?Math.min(...matching.map(d=>d.price)):null;
 return <a key={item.name} href={item.href||'#table'} onClick={()=>{if(item.category)window.dispatchEvent(new CustomEvent('wok-category',{detail:item.category}));}}><span className="craving-number">{String(i+1).padStart(2,'0')}</span><span className="craving-photo"><Image src={photo(item.image)} alt="" fill sizes="(max-width:700px) 96px, 110px"/></span><strong>{item.name}</strong><small>{starting?`From ${money(starting)}`:'Explore the bar'}</small></a>;
 })}</div></nav>;
}
