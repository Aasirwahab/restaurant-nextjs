'use client';
import { motionReduced } from './motion-preference';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { money, photo } from '@/content/site';
import { useMenu } from './menu-context';

/** Chapters are the categories that currently have dishes. */
function useChapters(){const {categories,dishes}=useMenu();return {dishes,chapters:categories.slice(1).filter(c=>dishes.some(d=>d.category===c))};}
type Turn={next:number;direction:1|-1;progress:number;settling:boolean;complete:boolean};

function BookPage({chapter,side}:{chapter:number;side:'photo'|'list'}){
 const {dishes,chapters}=useChapters();
 const items=dishes.filter(d=>d.category===chapters[chapter]);
 return side==='photo'?<div className="book-page book-photo"><div><Image src={photo(items[0].image)} alt={chapters[chapter]} fill sizes="(max-width:700px) 45vw, 460px"/></div><span lang="ar">لومي</span><h3>{chapters[chapter]}</h3><p>At full flame. By hand. To order.<br/>The way it should be.</p><small>{String(chapter*2+2).padStart(2,'0')}</small></div>:<div className="book-page book-list"><p className="eyebrow">Chapter {chapter+1}</p><h3>{chapters[chapter]}</h3><p className="book-note">Fresh ingredients. A little patience. A lot of soul.</p>{items.map(d=><article key={d.id}><div><h4>{d.name}</h4><span/><strong>{money(d.price)}</strong></div><p>{d.description}</p></article>)}<p className="book-dietary">Please ask our team about allergens and dietary requirements.</p><Link href="/menu">Read the full menu ↗</Link><small>{String(chapter*2+3).padStart(2,'0')}</small></div>;
}

export function MenuBook(){
 const {chapters}=useChapters();
 const [chapter,setChapter]=useState(0);const [turn,setTurn]=useState<Turn|null>(null);
 const current=useRef<Turn|null>(null);const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const gesture=useRef<{x:number;y:number;time:number;direction:1|-1|null}|null>(null);const ignoreClick=useRef(0);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 function update(value:Turn|null){current.current=value;setTurn(value);}
 function finish(value:Turn){if(value.complete)setChapter(value.next);update(null);}
 function settle(complete:boolean){const value=current.current;if(!value)return;const next={...value,progress:complete?1:0,settling:true,complete};update(next);timer.current=setTimeout(()=>finish(next),650);}
 function go(next:number){if(current.current||next<0||next>=chapters.length||next===chapter)return;if(motionReduced()){setChapter(next);return;}const value:Turn={next,direction:next>chapter?1:-1,progress:0,settling:false,complete:true};update(value);requestAnimationFrame(()=>requestAnimationFrame(()=>{if(current.current===value)settle(true);}));}
 function down(e:PointerEvent<HTMLDivElement>){if(e.pointerType!=='touch'||current.current)return;gesture.current={x:e.clientX,y:e.clientY,time:performance.now(),direction:null};}
 function move(e:PointerEvent<HTMLDivElement>){const start=gesture.current;if(!start||current.current?.settling)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(!start.direction){if(Math.abs(dy)>15&&Math.abs(dy)>Math.abs(dx)){gesture.current=null;return;}if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.3)return;const direction=dx<0?1:-1;const next=chapter+direction;if(next<0||next>=chapters.length){gesture.current=null;return;}start.direction=direction;if(e.isTrusted)e.currentTarget.setPointerCapture(e.pointerId);ignoreClick.current=performance.now()+800;update({next,direction,progress:0,settling:false,complete:false});}const value=current.current;if(value)update({...value,progress:Math.max(0,Math.min(.98,-dx*start.direction/(e.currentTarget.clientWidth*.8)))});}
 function up(e:PointerEvent<HTMLDivElement>){const start=gesture.current;gesture.current=null;if(!start?.direction)return;ignoreClick.current=performance.now()+600;const dx=e.clientX-start.x;const value=current.current;if(value)settle(value.progress>.28||(Math.abs(dx)>45&&performance.now()-start.time<230));}
 const forward=turn?.direction===1;
 return <section className="section book-section" id="menu-book"><p className="eyebrow">The menu</p><h2>Open the book.</h2><p className="book-instructions" id="book-help">Click a page or swipe to turn. Arrow keys work too.</p><p className="book-status" aria-live="polite">{chapters[chapter]}, chapter {chapter+1} of {chapters.length}</p><div className="menu-book physical-book" role="group" aria-label="Interactive menu book" aria-describedby="book-help" aria-busy={!!turn} tabIndex={0} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{gesture.current=null;if(current.current&&!current.current.settling)settle(false);}} onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(chapter+(e.key==='ArrowRight'?1:-1));}}} onClick={e=>{if(performance.now()<ignoreClick.current||(e.target as HTMLElement).closest('a,button'))return;const rect=e.currentTarget.getBoundingClientRect();go(chapter+(e.clientX<rect.left+rect.width/2?-1:1));}}>
 <BookPage chapter={turn&&!forward?turn.next:chapter} side="photo"/><BookPage chapter={turn&&forward?turn.next:chapter} side="list"/>
 <div className="book-spine" aria-hidden="true"/>
 {turn&&<div className={`turning-leaf ${forward?'leaf-forward':'leaf-backward'} ${turn.settling?'leaf-settling':''}`} style={{'--page-angle':`${turn.progress*(forward?-180:180)}deg`,'--page-shade':Math.sin(turn.progress*Math.PI)*.28} as CSSProperties} aria-hidden="true" inert onTransitionEnd={e=>{if(e.target===e.currentTarget&&e.propertyName==='transform'&&current.current?.settling){if(timer.current)clearTimeout(timer.current);finish(current.current);}}}><div className="leaf-face leaf-front"><BookPage chapter={chapter} side={forward?'list':'photo'}/></div><div className="leaf-face leaf-back"><BookPage chapter={turn.next} side={forward?'photo':'list'}/></div></div>}
 </div><div className="book-controls"><button aria-label="Previous menu chapter" disabled={chapter===0||!!turn} onClick={()=>go(chapter-1)}>←</button><div>{chapters.map((name,i)=><button key={name} className={chapter===i?'selected':''} aria-pressed={chapter===i} disabled={!!turn} onClick={()=>go(i)}>{name}</button>)}</div><button aria-label="Next menu chapter" disabled={chapter===chapters.length-1||!!turn} onClick={()=>go(chapter+1)}>→</button></div></section>;
}
