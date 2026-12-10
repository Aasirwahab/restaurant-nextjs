'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { motionReduced, MotionPreference } from './motion-preference';
import { CocktailHeadline } from './cocktail-headline';

const drinks=['Sichuan rita','Neon sour','Jasmine negroni','Oolong fashioned','Yuzu sunset','Lychee spritz','Golden coupe','Coastal highball'];
function BarPhoto({scene,label}:{scene:number;label?:string}){return <div className="bar-photo" role={label?'img':undefined} aria-label={label} aria-hidden={!label} style={{backgroundPosition:`${(scene%4)*100/3}% ${scene<4?0:100}%`}}/>;}

function JellyRibbon(){const id=useId();const pattern=useRef<SVGTSpanElement>(null);const [period,setPeriod]=useState(2100);const [bend,setBend]=useState(0);const [running,setRunning]=useState(false);const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{let alive=true;void document.fonts.ready.then(()=>{const width=pattern.current?.getComputedTextLength();if(alive&&width)setPeriod(width);});return()=>{alive=false;};},[]);
 useEffect(()=>{const el=ref.current;if(!el)return;const media=matchMedia('(prefers-reduced-motion: reduce)');let visible=false;function update(){setRunning(visible&&!motionReduced());}const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();});observer.observe(el);media.addEventListener('change',update);window.addEventListener('wok-motion',update);return()=>{observer.disconnect();media.removeEventListener('change',update);window.removeEventListener('wok-motion',update);};},[]);
 const y=14+bend;
 return <div className="elastic-ribbon" ref={ref} onPointerMove={e=>{if(e.pointerType==='mouse')setBend(((e.clientY-e.currentTarget.getBoundingClientRect().top)/e.currentTarget.clientHeight-.5)*16);}} onPointerLeave={()=>setBend(0)} aria-label="Jasmine negroni, lychee spritz, champagne nights, sunset sessions"><svg viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true"><defs><path id={id} d={`M -1440 40 Q -1080 ${y} -720 40 T 0 40 T 720 40 T 1440 40 T 2160 40 T 2880 40`}/></defs><path className="ribbon-cloth" d={`M0 14 Q360 ${y-25} 720 14 T1440 14 L1440 64 Q1080 ${105-y} 720 64 T0 64Z`}/><text><textPath href={`#${id}`} startOffset="0%">{Array.from({length:5},(_,i)=><tspan key={i} ref={i===0?pattern:undefined}>JASMINE NEGRONI　 <tspan className="ribbon-star">✦</tspan>　 LYCHEE SPRITZ　 <tspan className="ribbon-star">✦</tspan>　 CHAMPAGNE NIGHTS　 <tspan className="ribbon-star">✦</tspan>　 SUNSET SESSIONS　 <tspan className="ribbon-star">✦</tspan>　 NEON FRIDAYS　 <tspan className="ribbon-star">✦</tspan>　 </tspan>)}{running&&<animate attributeName="startOffset" from="0" to={`${-period}`} dur="32s" repeatCount="indefinite"/>}</textPath></text></svg></div>;
}

export function CocktailReel(){const section=useRef<HTMLElement>(null);const track=useRef<HTMLDivElement>(null);const [active,setActive]=useState(1);
 useEffect(()=>{
  const el=section.current,rail=track.current;if(!el||!rail)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,visible=false,top=0,span=1,max=0,x=0,lastTime=0,lastActive=1,initialized=false,disposed=false;
  function render(now:number){
   frame=0;if(!el||!rail||!visible||motionReduced()){lastTime=0;return;}
   const p=Math.max(0,Math.min(1,(scrollY-top-80)/span)),target=-p*max;
   const dt=lastTime?Math.min(64,now-lastTime):1000/60;lastTime=now;
   if(!initialized){x=target;initialized=true;}
   else x+=(target-x)*(1-Math.exp(-dt/50));
   if(Math.abs(target-x)<.1)x=target;
   rail.style.setProperty('--reel-x',`${x.toFixed(3)}px`);
   const nextActive=Math.min(8,Math.floor((max?-x/max:0)*8)+1);
   if(nextActive!==lastActive){lastActive=nextActive;setActive(nextActive);}
   if(x!==target)frame=requestAnimationFrame(render);else lastTime=0;
  }
  function schedule(){if(!frame&&visible&&!motionReduced())frame=requestAnimationFrame(render);}
  function measure(){if(!el||!rail||disposed)return;top=el.getBoundingClientRect().top+scrollY;span=Math.max(1,el.offsetHeight-innerHeight-160);max=Math.max(0,rail.scrollWidth-innerWidth);lastTime=0;rail.style.willChange=visible&&!motionReduced()?'transform':'auto';schedule();}
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;lastTime=0;rail.style.willChange=visible&&!motionReduced()?'transform':'auto';schedule();});
  io.observe(el);const resize=new ResizeObserver(measure);resize.observe(el);measure();void document.fonts.ready.then(measure);
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);media.addEventListener('change',measure);window.addEventListener('wok-motion',measure);
  return()=>{disposed=true;cancelAnimationFrame(frame);io.disconnect();resize.disconnect();rail.style.removeProperty('will-change');window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);media.removeEventListener('change',measure);window.removeEventListener('wok-motion',measure);};
 },[]);
 return <section className="cocktail-reel refined-cocktails" id="cocktails" ref={section}><div className="reel-sticky"><JellyRibbon/><div className="cocktail-title"><MotionPreference/><p>The cocktail bar of The Wok</p><CocktailHeadline/></div><div className="drink-track" ref={track} onScroll={e=>{if(motionReduced())setActive(Math.min(8,Math.round(e.currentTarget.scrollLeft/(e.currentTarget.scrollWidth-e.currentTarget.clientWidth)*7)+1));}}>{drinks.map((name,i)=><article key={name} style={{'--tilt':`${[-2,2,-2,2,-1,2,-2,1][i]}deg`,'--lift':`${[18,45,0,35,8,35,0,25][i]}px`} as CSSProperties}><BarPhoto scene={i} label={name}/><span>{String(i+1).padStart(2,'0')}</span><h3>{name}</h3></article>)}</div><div className="reel-progress"><span>Scroll →</span><progress value={active} max={8}/><span>{String(active).padStart(2,'0')} / 08</span></div></div></section>;
}

const nights=[{name:"Mixer’s choice",day:'After dark',scene:1,note:'A little neon. A little after dark. Discover your next favourite.'},{name:'Sunset sessions',day:'Sunday',scene:3,note:'Sea air, bright pours, and a little time to slow down.'},{name:'After work',day:'Evenings',scene:6,note:'Leave the day behind. Settle in with a golden pour.'},{name:'Slow Sundays',day:'Sunday',scene:7,note:'Long conversations, slow evenings, and another round together.'},{name:'Book the bar',day:'Your people',scene:4,note:'Bring your people and make an evening of it.'}];
export function BarNights(){const [active,setActive]=useState<number|null>(null);const [paused,setPaused]=useState(false);const [visible,setVisible]=useState(false);const section=useRef<HTMLElement>(null);
 useEffect(()=>{const el=section.current;if(!el)return;const io=new IntersectionObserver(([e])=>setVisible(e.isIntersecting));io.observe(el);return()=>io.disconnect();},[]);
 return <section className="bar-nights refined-nights" ref={section} data-paused={paused||active!==null||!visible}><div className="night-heading"><p className="eyebrow">At the bar this week</p><h2>Every night has a mood.</h2><button className="night-pause" aria-label={paused?'Play night cards':'Pause night cards'} onClick={()=>{setActive(null);setPaused(!paused);}}>{paused?'▶':'Ⅱ'}</button></div><div className="night-window"><div className="night-loop">{[0,1].map(copy=><div className="night-group" key={copy} aria-hidden={copy===1?true:undefined}>{nights.map((n,i)=><article key={n.name} onPointerEnter={e=>{if(e.pointerType==='mouse')setActive(i);}} onPointerLeave={e=>{if(e.pointerType==='mouse')setActive(null);}} className={active===i?'night-open':''} style={{'--night-tilt':`${i%2?2:-2}deg`} as CSSProperties}><button tabIndex={copy===1?-1:0} aria-expanded={active===i} onClick={()=>setActive(active===i?null:i)}><div className="night-image"><BarPhoto scene={n.scene}/><span>{n.day}</span></div><h3>{n.name}<b>{active===i?'−':'↗'}</b></h3></button>{active===i&&<div className="night-description"><div><small>When</small><strong>{n.day}</strong></div><p>{n.note}</p><a tabIndex={copy===1?-1:0} href="#booking">Plan your evening ↗</a></div>}</article>)}</div>)}</div></div></section>;
}

function StationVideo({station}:{station:'fire'|'steam'}){const ref=useRef<HTMLVideoElement>(null);useEffect(()=>{const video=ref.current;if(!video)return;const media=matchMedia('(prefers-reduced-motion: reduce)');const data=(navigator as Navigator&{connection?:{saveData:boolean}}).connection?.saveData;let visible=false;function sync(){if(!video)return;if(visible&&!motionReduced()&&!data)void video.play().catch(()=>{});else video.pause();}const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(entry.isIntersecting&&!video.src){video.src=`/videos/${station}-reference.webm`;video.load();}sync();},{rootMargin:'200px',threshold:.1});io.observe(video);media.addEventListener('change',sync);window.addEventListener('wok-motion',sync);return()=>{io.disconnect();media.removeEventListener('change',sync);window.removeEventListener('wok-motion',sync);video.pause();};},[station]);return <video ref={ref} muted loop playsInline preload="none" poster={`/images/bar/${station}-poster.webp`} aria-label={`${station==='fire'?'Fire':'Steam'} station footage from the supplied design reference`}/>;}

export function FireSteam(){const [position,setPosition]=useState(50);
 return <section className="fire-steam refined-stations"><div className="station-marquee" aria-hidden="true"><div>{[0,1].map(i=><span key={i}><b>Fire & steam</b> ✦ Wok hei ✦ Dim sum ✦ </span>)}</div></div><div className="comparison" style={{'--wipe':`${position}%`} as CSSProperties}><div className="station-base"><StationVideo station="steam"/></div><div className="station-fire"><StationVideo station="fire"/></div><div className="station-shade"/><div className="station-intro"><h2>Two stations.<br/><span>One kitchen.</span></h2><p>Watch both stations fire up from your table.</p><a className="button yellow" href="#booking">Book a reservation →</a></div><aside className="station-seat"><small>A seat at The Wok</small><strong>Find your place.</strong><a href="#booking">Explore the venue →</a></aside><div className="station-label station-label-fire"><small>02</small><strong>Fire</strong><span>Wok hei, at full flame</span></div><div className="station-label station-label-steam"><small>03</small><strong>Steam</strong><span>Bamboo, slow & soft</span></div><div className="comparison-handle"><span>← →</span></div><input type="range" min="5" max="95" value={position} aria-label="Compare fire and steam" onChange={e=>setPosition(Number(e.target.value))}/><button className="station-reset" onClick={()=>setPosition(50)} aria-label="Center fire and steam divider">Center divider</button></div><div className="station-marquee station-marquee-bottom" aria-hidden="true"><div>{[0,1].map(i=><span key={i}>Made to order ✦ Since the first flame ✦ </span>)}</div></div></section>;
}
