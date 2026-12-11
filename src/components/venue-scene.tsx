'use client';
import { useEffect, useRef, useState } from 'react';
import type { VenueController, VenueState } from '@/lib/venue-renderer';

export default function VenueScene({state,onChoose}:{state:VenueState;onChoose:(id:number)=>void}){
 const host=useRef<HTMLDivElement>(null);const controller=useRef<VenueController|null>(null);const latest=useRef({state,onChoose});const [ready,setReady]=useState(false);const [failed,setFailed]=useState(false);
 useEffect(()=>{const previous=latest.current.state;latest.current={state,onChoose};if(previous.tables!==state.tables||previous.fresh!==state.fresh||previous.pickedId!==state.pickedId||previous.focus!==state.focus||previous.narrow!==state.narrow||previous.spin!==state.spin||previous.zoom!==state.zoom)controller.current?.update(state);},[state,onChoose]);
 useEffect(()=>{const el=host.current;if(!el)return;let disposed=false,started=false;function fail(){setFailed(true);setReady(false);controller.current?.dispose();controller.current=null;}el.addEventListener('venue-error',fail);const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting||started)return;started=true;void import('@/lib/venue-renderer').then(({createVenue})=>{if(disposed)return;try{controller.current=createVenue(el,latest.current.state,id=>latest.current.onChoose(id));setReady(true);}catch{fail();}}).catch(()=>{if(!disposed)fail();});},{rootMargin:'300px'});observer.observe(el);return()=>{disposed=true;observer.disconnect();el.removeEventListener('venue-error',fail);controller.current?.dispose();controller.current=null;};},[]);
 return <div className="tb-webgl" data-ready={ready} data-failed={failed}><div className="tb-webgl-host" ref={host}/>{!ready&&<span className="tb-webgl-loading" role="status">{failed?'Showing the simplified venue view':'Preparing your view…'}</span>}</div>;
}
