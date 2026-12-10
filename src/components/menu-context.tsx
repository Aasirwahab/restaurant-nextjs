'use client';
import { createContext, useContext } from 'react';
import type { Menu } from '@/content/site';

const Context = createContext<Menu | null>(null);
export function MenuProvider({ menu, children }: { menu: Menu; children: React.ReactNode }) {
 return <Context.Provider value={menu}>{children}</Context.Provider>;
}
export function useMenu() { const value = useContext(Context); if (!value) throw new Error('MenuProvider is required'); return value; }
