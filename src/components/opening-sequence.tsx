'use client';

import { useEffect, useRef } from 'react';
import { BrandMark } from './brand-mark';

export type OpeningPhase = 'loading' | 'reveal' | 'assemble' | 'settle' | 'ready';

export function OpeningSequence({ phase, onPhase }: { phase: OpeningPhase; onPhase: (phase: OpeningPhase) => void }) {
 const shell = useRef<HTMLDivElement>(null);
 const mark = useRef<HTMLDivElement>(null);
 const finish = useRef<() => void>(() => {});

 useEffect(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const navigation=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
  const replayReload=navigation?.type==='reload';
  const timers: ReturnType<typeof setTimeout>[] = [];
  let cancelled = false;
  let completed = false;
  const covered = [...document.querySelectorAll<HTMLElement>('header.header, body > footer, .restaurant-marquee, #main > :not(.opening-sequence):not(noscript)')];
  const previous = covered.map(el => el.inert);
  const release = () => {
   covered.forEach((el,i) => { el.inert = previous[i]; });
   delete document.documentElement.dataset.wokOpening;
   if(replayReload) history.scrollRestoration='auto';
  };
  const complete = () => {
   if (completed || cancelled) return;
   completed = true;
   timers.forEach(clearTimeout);
   release();
   if (shell.current?.contains(document.activeElement)) document.querySelector<HTMLElement>('.header .logo')?.focus({ preventScroll:true });
   onPhase('ready');
  };
  finish.current = complete;
  // Hard reloads replay from the top, even after a scroll or hash navigation.
  // New deep-link visits and reduced motion still bypass the entrance.
  if (motion.matches || (!replayReload && (location.hash || scrollY > 50))) {
   queueMicrotask(complete);
   return () => { cancelled = true; };
  }
  if(replayReload){history.scrollRestoration='manual';window.scrollTo({top:0,left:0,behavior:'instant'});}
  if(shell.current) shell.current.dataset.booted='true';
  covered.forEach(el => { el.inert = true; });
  document.documentElement.dataset.wokOpening = 'true';
  const started = performance.now();
  const hero = document.querySelector<HTMLElement>('.rotating-hero');
  const table = hero?.querySelector<HTMLElement>('.linen-table');
  const scene = hero?.querySelector<HTMLElement>('.rotating-scene');
  const anchor = hero?.querySelector<HTMLElement>('.intro-table-anchor');
  // Keep the final table geometry fixed. Only its compositor transform changes.
  const measureTable = () => {
   if (!table || !scene || !anchor) return;
   const origin = scene.getBoundingClientRect();
   const destination = anchor.getBoundingClientRect();
   const diameter = table.offsetWidth;
   table.style.setProperty('--intro-x', `${destination.x + destination.width/2 - origin.x - table.offsetLeft - diameter/2}px`);
   table.style.setProperty('--intro-y', `${destination.y + destination.height/2 - origin.y - table.offsetTop - diameter/2}px`);
   table.style.setProperty('--intro-scale', `${destination.width/diameter}`);
  };
  measureTable();
  const resize = new ResizeObserver(measureTable);
  if (scene) resize.observe(scene);
  if (anchor) resize.observe(anchor);
  const onTableSettled = (event: TransitionEvent) => {
   if (event.target === table && event.propertyName === 'transform' && hero?.dataset.intro === 'settle') complete();
  };
  table?.addEventListener('transitionend', onTableSettled);
  const target = document.querySelector('.header .logo')?.getBoundingClientRect();
  const source = mark.current?.getBoundingClientRect();
  if (target && source && shell.current) {
   shell.current.style.setProperty('--logo-x', `${target.x + target.width/2 - source.x - source.width/2}px`);
   shell.current.style.setProperty('--logo-y', `${target.y + target.height/2 - source.y - source.height/2}px`);
   shell.current.style.setProperty('--logo-scale', `${target.width/source.width}`);
   shell.current.style.setProperty('--curtain-x', `${target.x + target.width/2}px`);
   shell.current.style.setProperty('--curtain-y', `${target.y + target.height/2}px`);
  }
  const schedule = (callback: () => void, delay: number) => timers.push(setTimeout(() => { if (!cancelled && !completed) callback(); }, delay));
  const reveal = () => {
   if (cancelled || completed) return;
   onPhase('reveal');
   schedule(() => onPhase('assemble'), 700);
   schedule(() => {
    onPhase('settle');
    // Start the fallback from the actual zoom start, including on a busy device.
    // transitionend normally releases it after the full 1.15s transform.
    schedule(complete, 1450);
   }, 1350);
  };
  // Decode only visible table assets. Never wait indefinitely on the network.
  const images = [...document.querySelectorAll<HTMLImageElement>('.orbit-plate img')];
  const decoded = Promise.allSettled(images.map(img => img.decode().catch(() => {})));
  const deadline = new Promise<void>(resolve => schedule(resolve, 2300));
  void Promise.race([decoded, deadline]).then(() => {
   if (!cancelled && !completed) schedule(reveal, Math.max(0, 1500 - (performance.now()-started)));
  });
  schedule(complete, 6500);
  const onMotion = () => { if (motion.matches) complete(); };
  const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') complete(); };
  motion.addEventListener('change', onMotion);
  window.addEventListener('keydown', onKey);
  return () => {
   cancelled = true;
   timers.forEach(clearTimeout);
   resize.disconnect();
   table?.removeEventListener('transitionend', onTableSettled);
   release();
   motion.removeEventListener('change', onMotion);
   window.removeEventListener('keydown', onKey);
  };
 }, [onPhase]);

 return <div className="opening-sequence" data-phase={phase} ref={shell}>
  <div className="opening-curtain"/>
  <div className="opening-brand" ref={mark}>
   <div className="opening-embers" aria-hidden="true">{Array.from({length:28},(_,i)=><i key={i} style={{'--ember-x':`${((i*37)%101)-50}px`,'--ember-drift':`${((i*23)%61)-30}px`,'--ember-delay':`${(i%14)*.11}s`,'--ember-size':`${1+(i%3)*.7}px`,'--ember-duration':`${1.1+(i%6)*.17}s`} as React.CSSProperties}/>)}</div>
   <BrandMark/>
   <p className="opening-tagline">Emirati kitchen</p><span className="opening-tagline-small">by the sea</span>
  </div>
  <p className="opening-status" role="status">Lighting the grill<span aria-hidden="true">...</span></p>
  <button className="opening-skip" onClick={() => finish.current()}>Skip intro ↗</button>
 </div>;
}
