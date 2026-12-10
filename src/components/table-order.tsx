'use client';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';

type TableOrder = { order: Record<string,number>; update: (id:string,delta:number)=>void; clear:()=>void };
const Context=createContext<TableOrder|null>(null);
export function TableOrderProvider({children}:{children:React.ReactNode}) {
 const [order,setOrder]=useState<Record<string,number>>({});
 const update=useCallback((id:string,delta:number)=>setOrder(current=>({...current,[id]:Math.max(0,(current[id]||0)+delta)})),[]);
 const clear=useCallback(()=>setOrder({}),[]);
 const value=useMemo(()=>({order,update,clear}),[order,update,clear]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useTableOrder(){const value=useContext(Context);if(!value)throw new Error('TableOrderProvider is required');return value;}
