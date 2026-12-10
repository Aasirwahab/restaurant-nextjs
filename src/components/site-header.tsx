'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BrandMark } from './brand-mark';
import { CartDrawer } from './cart-drawer';

const links=[{id:'home',label:'Home',href:'/'},{id:'cocktails',label:'Cocktails',href:'/#cocktails'},{id:'menu',label:'Menu',href:'/menu'},{id:'kitchen',label:'Kitchen',href:'/#kitchen'}];
export function SiteHeader(){
 const pathname=usePathname();
 const [section,setSection]=useState('home');
 const mobile=useRef<HTMLDetailsElement>(null);
 const active=pathname.startsWith('/menu')?'menu':section;
 useEffect(()=>{
  const readHash=()=>{
   const navigation=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
   const replaying=navigation?.type==='reload'&&document.querySelector('.opening-sequence');
   setSection(replaying?'home':location.hash==='#cocktails'?'cocktails':location.hash==='#kitchen'?'kitchen':'home');
  };
  readHash();
  const close=(event:KeyboardEvent)=>{if(event.key==='Escape'&&mobile.current?.open){mobile.current.open=false;mobile.current.querySelector('summary')?.focus();}};
  const outside=(event:PointerEvent)=>{if(mobile.current?.open&&!mobile.current.contains(event.target as Node))mobile.current.open=false;};
  window.addEventListener('hashchange',readHash);window.addEventListener('keydown',close);window.addEventListener('pointerdown',outside);
  return()=>{window.removeEventListener('hashchange',readHash);window.removeEventListener('keydown',close);window.removeEventListener('pointerdown',outside);};
 },[pathname]);
 useEffect(()=>{if(pathname!=='/')return;let frame=0;function read(){frame=0;const threshold=innerHeight*.35;const cocktails=document.getElementById('cocktails');const kitchen=document.getElementById('kitchen');const book=document.getElementById('menu-book');if(cocktails&&cocktails.getBoundingClientRect().top<threshold)setSection('cocktails');else if(book&&book.getBoundingClientRect().top<threshold&&book.getBoundingClientRect().bottom>threshold)setSection('menu');else if(kitchen&&kitchen.getBoundingClientRect().top<threshold&&kitchen.getBoundingClientRect().bottom>threshold)setSection('kitchen');else setSection('home');}function scroll(){if(!frame)frame=requestAnimationFrame(read);}window.addEventListener('scroll',scroll,{passive:true});return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',scroll);};},[pathname]);
 function select(id:string){setSection(id);if(mobile.current)mobile.current.open=false;}
 return <header className="header">
  <Link href="/" className="logo" aria-label="The Wok home" onClick={()=>select('home')}><BrandMark/></Link>
  <nav className="desktop-navigation" aria-label="Main navigation">{links.map(link=><Link key={link.id} href={link.href} aria-current={active===link.id?'page':undefined} onClick={()=>select(link.id)}>{link.label}</Link>)}</nav>
  <CartDrawer onOpen={()=>{if(mobile.current)mobile.current.open=false;}}/>
  <Link className="button yellow header-booking" href="/#booking">Book a table <span aria-hidden="true">↗</span></Link>
  <details className="mobile-header-menu" ref={mobile}>
   <summary aria-label="Toggle navigation menu" aria-controls="mobile-navigation"><span/><span/></summary>
   <nav id="mobile-navigation" aria-label="Mobile navigation">{links.map(link=><Link key={link.id} href={link.href} aria-current={active===link.id?'page':undefined} onClick={()=>select(link.id)}>{link.label}<span aria-hidden="true">↗</span></Link>)}<Link href="/#booking" className="mobile-booking" onClick={()=>select('home')}>Book a table <span aria-hidden="true">↗</span></Link></nav>
  </details>
 </header>;
}
