'use client';
import { useEffect, useState } from 'react';
export function motionReduced(){return document.documentElement.dataset.motion==='reduced';}
export function MotionPreference(){const [reduced,setReduced]=useState(false);useEffect(()=>{let mounted=true;function sync(){setReduced(motionReduced());}queueMicrotask(()=>{if(mounted)sync();});window.addEventListener('wok-motion',sync);return()=>{mounted=false;window.removeEventListener('wok-motion',sync);};},[]);return <button className="motion-preference" aria-pressed={reduced} onClick={()=>{const next=!reduced;document.documentElement.dataset.motion=next?'reduced':'full';window.dispatchEvent(new Event('wok-motion'));setReduced(next);}}>{reduced?'Enable animations':'Reduce animations'}</button>;}
