'use client';
import { useEffect, useRef } from 'react';

type Api = { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void };
declare global { interface Window { turnstile?: Api } }

const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading: Promise<Api> | undefined;
const load = () => loading ??= new Promise<Api>((resolve, reject) => {
 if (window.turnstile) return resolve(window.turnstile);
 const script = document.createElement('script');
 script.src = SRC; script.async = true;
 script.onload = () => window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile missing'));
 script.onerror = () => { loading = undefined; reject(new Error('Turnstile failed to load')); };
 document.head.append(script);
});

/** Cloudflare's invisible bot check. It only shows something if it needs the visitor to prove they are human. */
export function Turnstile({ siteKey, onToken }: { siteKey: string; onToken: (token: string) => void }) {
 const box = useRef<HTMLDivElement>(null);
 const callback = useRef(onToken);
 useEffect(() => { callback.current = onToken; });
 useEffect(() => {
  let id: string | undefined, gone = false;
  load().then(api => {
   if (gone || !box.current) return;
   id = api.render(box.current, {
    sitekey: siteKey, appearance: 'interaction-only', size: 'flexible',
    callback: (t: string) => callback.current(t),
    'expired-callback': () => callback.current(''),
    'error-callback': () => callback.current(''),
   });
  }).catch(() => callback.current(''));
  return () => { gone = true; callback.current(''); if (id) window.turnstile?.remove(id); };
 }, [siteKey]);
 return <div ref={box} className="tb-turnstile"/>;
}
