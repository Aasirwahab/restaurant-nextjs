'use client';
import { useEffect, useRef, useState } from 'react';
import type { VenueController, VenueState } from '@/lib/venue-renderer';

export default function VenueScene({state,onChoose}:{state:VenueState;onChoose:(id:number)=>void}){
 const host=useRef<HTMLDivElement>(null);const controller=useRef<VenueController|null>(null);const latest=useRef({state,onChoose});const [ready,setReady]=useState(false);const [failed,setFailed]=useState(false);
 useEffect(()=>{const previous=latest.current.state;latest.current={state,onChoose};if(previous.tables!==state.tables||previous.fresh!==state.fresh||previous.pickedId!==state.pickedId||previous.focus!==state.focus||previous.narrow!==state.narrow||previous.spin!==state.spin||previous.zoom!==state.zoom)controller.current?.update(state);},[state,onChoose]);
 useEffect(()=>{
  const el=host.current;
  if(!el)return;
  const hostElement=el;
  let disposed=false, visible=false, started=false;
  let timer:number|undefined;
  let idle:number|undefined;
  function cancel(){
   window.clearTimeout(timer);
   if(idle!==undefined)window.cancelIdleCallback(idle);
  }
  function stopWatching(){
   cancel();
   observer.disconnect();
   window.removeEventListener('scroll',schedule);
   document.removeEventListener('visibilitychange',schedule);
  }
  function fail(){
   if(disposed)return;
   stopWatching();
   setFailed(true);
   setReady(false);
   controller.current?.dispose();
   controller.current=null;
  }
  // Keep the CSS floor interactive while scrolling past the venue. The import
  // can finish mid-scroll, so recheck visibility and quiet time before WebGL.
  let create:typeof import('@/lib/venue-renderer').createVenue | undefined;
  let loading=false;
  function prepare(){
   if(disposed||started||!visible||document.hidden)return;
   if(!create){
    if(loading)return;
    loading=true;
    void import('@/lib/venue-renderer').then(module=>{
     create=module.createVenue;
     schedule();
    }).catch(fail);
    return;
   }
   started=true;
   stopWatching();
   try{
    controller.current=create(hostElement,latest.current.state,id=>latest.current.onChoose(id),()=>setReady(true));
   }catch{fail();}
  }
  function schedule(){
   cancel();
   if(disposed||started||!visible||document.hidden)return;
   timer=window.setTimeout(()=>{
    if(window.requestIdleCallback)idle=window.requestIdleCallback(prepare,{timeout:500});
    else prepare();
   },create?120:300);
  }
  const observer=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting&&entry.intersectionRatio>=.15;
   schedule();
  },{threshold:.15});
  observer.observe(el);
  window.addEventListener('scroll',schedule,{passive:true});
  document.addEventListener('visibilitychange',schedule);
  el.addEventListener('venue-error',fail);
  return()=>{
   disposed=true;
   stopWatching();
   el.removeEventListener('venue-error',fail);
   controller.current?.dispose();
   controller.current=null;
  };
 },[]);
 return <div className="tb-webgl" data-ready={ready} data-failed={failed}><div className="tb-webgl-host" ref={host}/>{!ready&&<span className="tb-webgl-loading" role="status">{failed?'Showing the simplified venue view':'Preparing your view…'}</span>}</div>;
}
