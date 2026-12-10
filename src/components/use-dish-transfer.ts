'use client';
import { useCallback, useEffect, useRef } from 'react';
import { motionReduced } from './motion-preference';

export function useDishTransfer(){
 const cancel=useRef<()=>void>(()=>{});
 useEffect(()=>()=>cancel.current(),[]);
 return useCallback((source:HTMLImageElement|null,id:string,commit:()=>void)=>new Promise<void>(resolve=>{
  cancel.current();
  let frame=0,finished=false,target:HTMLElement|null=null;
  const reduced=motionReduced();
  const origin=source?.getBoundingClientRect();
  const clone=source&&origin&&!reduced?source.cloneNode(false) as HTMLImageElement:null;
  const finish=(land=false)=>{
   if(finished)return;finished=true;cancelAnimationFrame(frame);clone?.remove();
   if(target){target.style.removeProperty('visibility');target.style.removeProperty('animation');if(land){target.classList.remove('dish-landing');void target.offsetWidth;target.classList.add('dish-landing');}}
   delete document.documentElement.dataset.dishTransfer;
   if(land)document.querySelector<HTMLElement>('#table h2')?.focus({preventScroll:true});
   resolve();
  };
  cancel.current=()=>finish();
  if(clone&&origin){
   clone.removeAttribute('srcset');clone.removeAttribute('sizes');clone.src=source!.currentSrc||source!.src;
   clone.className='flying-dish';clone.setAttribute('aria-hidden','true');clone.alt='';
   Object.assign(clone.style,{position:'fixed',left:'0',top:'0',width:`${origin.width}px`,height:`${origin.height}px`,maxWidth:'none',objectFit:'cover',borderRadius:'50%',pointerEvents:'none',zIndex:'1000',transformOrigin:'center',willChange:'transform',transform:`translate3d(${origin.left}px,${origin.top}px,0)`});
   document.body.append(clone);
  }
  document.documentElement.dataset.dishTransfer='active';
  commit();
  // Wait for React to place the actual ordered dish in the destination table.
  frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{
   if(finished)return;
   const section=document.getElementById('table');
   target=section?.querySelector<HTMLElement>(`[data-table-dish="${id}"]`)||null;
   if(!section||!target){finish();return;}
   target.style.animation='none';
   const startScroll=scrollY;
   const padding=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;
   const maxScroll=Math.max(0,document.documentElement.scrollHeight-innerHeight);
   const destinationScroll=Math.max(0,Math.min(maxScroll,section.getBoundingClientRect().top+startScroll-padding));
   if(clone)target.style.visibility='hidden';
   if(reduced||!clone||!origin){section.scrollIntoView({behavior:'instant',block:'start'});finish(true);return;}
   const began=performance.now();
   const animate=(time:number)=>{
    if(finished)return;
    const p=Math.min(1,(time-began)/1300),ease=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
    window.scrollTo({top:startScroll+(destinationScroll-startScroll)*ease,behavior:'instant'});
    const destination=target!.getBoundingClientRect();
    const endX=destination.x+destination.width/2,endY=destination.y+destination.height/2;
    const x=origin.x+origin.width/2+(endX-origin.x-origin.width/2)*ease+Math.sin(Math.PI*p)*25;
    const y=origin.y+origin.height/2+(endY-origin.y-origin.height/2)*ease-Math.sin(Math.PI*p)*45;
    const scale=1+(destination.width/origin.width-1)*ease;
    clone.style.transform=`translate3d(${x-origin.width/2}px,${y-origin.height/2}px,0) scale(${scale}) rotate(${p*360}deg)`;
    if(p<1)frame=requestAnimationFrame(animate);else finish(true);
   };
   frame=requestAnimationFrame(animate);
  });});
 }),[]);
}
