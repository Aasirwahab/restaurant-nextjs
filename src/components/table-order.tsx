'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useMenu } from './menu-context';

type TableOrder = { order: Record<string,number>; update: (id:string,delta:number)=>void; clear:()=>void };
const Context=createContext<TableOrder|null>(null);
export function TableOrderProvider({children}:{children:React.ReactNode}) {
 const {dishes}=useMenu();
 const [order,setOrder]=useState<Record<string,number>>({});
 const restored=useRef(false);
 useEffect(()=>{let mounted=true;queueMicrotask(()=>{if(!mounted)return;let saved:Record<string,unknown>={};try{saved=JSON.parse(sessionStorage.getItem('wok-cart')||'{}')||{};}catch{}const valid=Object.fromEntries(dishes.flatMap(d=>{const count=saved[d.id];return typeof count==='number'&&Number.isInteger(count)&&count>0?[[d.id,Math.min(99,count)]]:[];}));restored.current=true;setOrder(current=>Object.fromEntries(dishes.flatMap(d=>{const count=Math.min(99,(valid[d.id]||0)+(current[d.id]||0));return count>0?[[d.id,count]]:[];})));});return()=>{mounted=false;};},[dishes]);
 useEffect(()=>{if(restored.current)try{sessionStorage.setItem('wok-cart',JSON.stringify(order));}catch{}},[order]);
 const update=useCallback((id:string,delta:number)=>{if(!dishes.some(d=>d.id===id)||!Number.isFinite(delta))return;setOrder(current=>({...current,[id]:Math.min(99,Math.max(0,(current[id]||0)+Math.trunc(delta)))}));},[dishes]);
 const clear=useCallback(()=>setOrder({}),[]);
 const value=useMemo(()=>({order,update,clear}),[order,update,clear]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useTableOrder(){const value=useContext(Context);if(!value)throw new Error('TableOrderProvider is required');return value;}
