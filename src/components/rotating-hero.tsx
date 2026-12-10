'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { dishes, money, photo } from '@/content/site';
import { dishDetails } from '@/content/dish-details';
import { OpeningSequence, type OpeningPhase } from './opening-sequence';
import { PaintedRing } from './painted-ring';
import { focusProfiles } from '@/content/dish-focus';
import { IngredientCutout } from './ingredient-cutout';
import { useTableOrder } from './table-order';

export function RotatingHero() {
 const [step,setStep] = useState(2);
 const [phase,setPhase] = useState<OpeningPhase>('loading');
 const [detail,setDetail] = useState(false);
 const [quantity,setQuantity] = useState(1);
 const [added,setAdded] = useState(false);
 const {update}=useTableOrder();
 const start = useRef<number|null>(null);
 const viewButton = useRef<HTMLButtonElement>(null);
 const backButton = useRef<HTMLButtonElement>(null);
 const index = ((step%dishes.length)+dishes.length)%dishes.length;
 const dish = dishes[index];
 const info = dishDetails[dish.id];
 const profile = focusProfiles[dish.id];
 const angleStep = 360/dishes.length;

 function change(delta: number) { setStep(s=>s+delta); setDetail(false); setQuantity(1); setAdded(false); }
 const closeDetail=useCallback(()=>{setDetail(false);requestAnimationFrame(()=>viewButton.current?.focus({preventScroll:true}));},[]);
 function selectDish(i: number) {
  if (i===index) setDetail(open=>!open);
  else { setStep(step+i-index); setDetail(true); setQuantity(1); setAdded(false); }
 }
 useEffect(()=>{
  if (!detail) return;
  backButton.current?.focus({preventScroll:true});
  const onKey = (event: KeyboardEvent) => {
   if (event.key==='Escape') closeDetail();
  };
  window.addEventListener('keydown',onKey);
  return ()=>window.removeEventListener('keydown',onKey);
 },[detail,closeDetail]);

 return <>
  {phase!=='ready'&&<OpeningSequence phase={phase} onPhase={setPhase}/>}
  <noscript><style>{`.opening-sequence{display:none!important}.rotating-hero .hero-copy{opacity:1!important;transform:none!important}.rotating-hero .orbit-plate{opacity:1!important;animation:none!important;scale:1!important}`}</style></noscript>
  <section className="hero rotating-hero" data-intro={phase} data-details={detail?'open':'closed'}>
   <div className="hero-copy">
    <p className="eyebrow">鑊氣 <span>Chinese kitchen by the sea</span></p>
    <div className="dish-index">{String(index+1).padStart(2,'0')} / {String(dishes.length).padStart(2,'0')}<span>{dish.tag}</span></div>
    <h1 aria-label={dish.name}><span className="focus-title-lead">{profile.lead}</span><span>{profile.accent}</span></h1>
    <button ref={backButton} className="back-to-table" onClick={closeDetail} hidden={!detail}>← Back to the table</button>
    <p className="description">{detail?info.preparation:dish.description}</p>
    <div className="hero-actions" hidden={detail}><strong>{money(dish.price)}</strong><button ref={viewButton} className="button cream" aria-expanded={detail} aria-controls="hero-dish-details" onClick={()=>{setDetail(true);setAdded(false);}}>View the dish <span aria-hidden="true">↗</span></button></div>
    <section className="hero-dish-details" id="hero-dish-details" aria-labelledby="dish-details-heading" hidden={!detail}>
     <h2 id="dish-details-heading">Flavour</h2>
     <p className="flavour-summary">{profile.flavour}</p>
     <div className="flavour-meters">{['Heat','Umami','Sweet','Tang','Smoke'].map((label,i)=><div className="flavour-meter" key={label}><span>{label}</span><div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={5} aria-valuenow={profile.levels[i]}>{Array.from({length:5},(_,n)=><i key={n} className={n<profile.levels[i]?'filled':''}/>)}</div></div>)}</div>
     <p className="focus-ingredient-summary">{profile.ingredients.map(ingredient=>ingredient.label).join(' · ')}</p>
     <div className="dish-add-actions"><div className="dish-quantity"><button aria-label="Decrease dish quantity" disabled={quantity===1} onClick={()=>{setQuantity(q=>q-1);setAdded(false);}}>−</button><output aria-label="Dish quantity">{quantity}</output><button aria-label="Increase dish quantity" disabled={quantity===20} onClick={()=>{setQuantity(q=>q+1);setAdded(false);}}>+</button></div><button className="button cream" onClick={()=>{update(dish.id,quantity);setAdded(true);}}>{added?'Added to your table ✓':'Add to your table +'} </button></div>
     <p className="dish-added-status" role="status">{added?`${quantity} × ${dish.name} added to your table.`:''}</p>
     <small>Please ask our team about allergens and dietary requirements.</small>
    </section>
    <div className="hero-dish-navigation" hidden={detail}>
     <div className="carousel-controls"><button aria-label="Previous dish" onClick={()=>change(-1)}>←</button><div>{dishes.map((d,i)=><button key={d.id} className={i===index?'active':''} aria-label={`Show ${d.name}`} aria-pressed={i===index} onClick={()=>{setStep(step+i-index);setDetail(false);}}/>)}</div><button aria-label="Next dish" onClick={()=>change(1)}>→</button></div>
     <p className="micro">Drag the table · Tap a dish to see what’s inside</p>
    </div>
   </div>
   <div className="rotating-scene" onPointerDown={e=>{start.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);}} onPointerUp={e=>{if(start.current!==null){const delta=e.clientX-start.current;if(Math.abs(delta)>35)change(delta>0?-1:1);start.current=null;}}} onPointerCancel={()=>{start.current=null;}}>
    <div className="intro-table-anchor" aria-hidden="true"/>
    <div className="linen-table">
     <div className="dish-orbit" inert={detail} style={{transform:`rotate(${-step*angleStep}deg)`}}>
      {dishes.map((d,i)=>{
       const angle=(i*angleStep+210)*Math.PI/180;
       const current=i===index;
       return <button type="button" className={`orbit-plate ${current?'current-plate':''}`} key={d.id} aria-label={`View ${d.name} details`} aria-expanded={current&&detail} aria-controls="hero-dish-details" onPointerDown={e=>e.stopPropagation()} onClick={()=>selectDish(i)} style={{'--dish-delay':`${i*85}ms`,left:`${(50+34*Math.cos(angle)).toFixed(3)}%`,top:`${(50+34*Math.sin(angle)).toFixed(3)}%`,transform:`translate(-50%,-50%) rotate(calc(${step*angleStep}deg + var(--dish-upright-offset, 0deg)))`} as React.CSSProperties}>
        <PaintedRing/>
        <span className="plate-photo"><Image src={photo(d.image)} alt="" fill sizes="(max-width:700px) 48vw, (min-width:1500px) 270px, 230px" preload={i===2} draggable={false}/></span>
       </button>;
      })}
     </div>
     <div className="center-mark"><span>鑊氣</span><p>The art of<br/>a good evening.</p></div>
    </div>
    {detail&&<div className="dish-focus-scene"><div className="focused-dish" style={{'--ring-hue':dish.id==='wontons'?'-85deg':'0deg'} as React.CSSProperties}><PaintedRing tone={dish.id==='wontons'?'red':'green'}/><Image className="focused-dish-image" src={photo(dish.image)} alt={dish.name} fill sizes="(max-width:700px) 250px, (max-width:1100px) 330px, 450px"/><div className="focused-ingredient-cloud" data-count={profile.ingredients.length}>{profile.ingredients.map((ingredient,n)=><figure className={`focus-ingredient focus-ingredient-${n}`} key={ingredient.key} style={{'--ingredient-delay':`${n*75}ms`} as React.CSSProperties}><IngredientCutout ingredient={ingredient.key}/><figcaption><strong>{ingredient.label}</strong><span>{ingredient.note}</span></figcaption></figure>)}</div></div></div>}
   </div>
   <div className="hero-bottom"><span>Fresh folds. Fierce fire. Sea air.</span><a href="#table">Take a seat ↓</a></div>
  </section>
 </>;
}
