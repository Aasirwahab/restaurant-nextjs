'use client';
import { useEffect, useState } from 'react';
export function motionReduced(){return document.documentElement.dataset.motion!=='full'&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
export function MotionPreference(){const [reduced,setReduced]=useState(false);useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');let mounted=true;function sync(){setReduced(motionReduced());}queueMicrotask(()=>{if(mounted)sync();});media.addEventListener('change',sync);return()=>{mounted=false;media.removeEventListener('change',sync);};},[]);return reduced?<button className="motion-preference" onClick={()=>{document.documentElement.dataset.motion='full';window.dispatchEvent(new Event('wok-motion'));setReduced(false);}}>Enable animations</button>:null;}
