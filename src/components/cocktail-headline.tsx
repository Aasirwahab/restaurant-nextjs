'use client';

import { useEffect, useRef } from 'react';
import { motionReduced } from './motion-preference';

const phrases=['Dangerously','Much too','Wildly','Seriously'];
const typeDelay=85,deleteDelay=45,holdDelay=1800,emptyDelay=360;

/** A timed loop independent of the reel position, shared by every viewport. */
export function CocktailHeadline(){
 const heading=useRef<HTMLHeadingElement>(null);const text=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  const el=heading.current,node=text.current;if(!el||!node)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0,length=0,deleting=false,visible=false,timer:ReturnType<typeof setTimeout>|undefined;
  function stop(){if(timer!==undefined){clearTimeout(timer);timer=undefined;}}
  function tick(){
   timer=undefined;if(!visible||document.hidden||motionReduced())return;
   const phrase=phrases[index];let delay:number;
   if(deleting){length=Math.max(0,length-1);delay=deleteDelay;if(length===0){deleting=false;index=(index+1)%phrases.length;delay=emptyDelay;}}
   else{length=Math.min(phrase.length,length+1);delay=typeDelay;if(length===phrase.length){deleting=true;delay=holdDelay;}}
   node!.textContent=phrases[index].slice(0,length);
   timer=setTimeout(tick,delay);
  }
  function sync(){stop();const reduced=motionReduced();el!.dataset.typing=reduced?'static':'active';if(reduced){node!.textContent=phrases[0];return;}node!.textContent=phrases[index].slice(0,length);if(visible&&!document.hidden)timer=setTimeout(tick,emptyDelay);}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});observer.observe(el);
  media.addEventListener('change',sync);window.addEventListener('wok-motion',sync);document.addEventListener('visibilitychange',sync);sync();
  return()=>{stop();observer.disconnect();media.removeEventListener('change',sync);window.removeEventListener('wok-motion',sync);document.removeEventListener('visibilitychange',sync);};
 },[]);
 return <h2 ref={heading} className="cocktail-type-heading" aria-label="Dangerously delicious."><span className="cocktail-type-line" aria-hidden="true"><span ref={text} className="cocktail-type-word">Dangerously</span><span className="cocktail-type-cursor"/></span><span className="cocktail-type-fixed" aria-hidden="true">Delicious.</span></h2>;
}
