'use client';

import { Play, Accessibility } from 'lucide-react';

export function motionReduced() {
  return document.documentElement.dataset.motion === 'reduced';
}

function applyMotion(reduced: boolean) {
  document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
  window.dispatchEvent(new Event('wok-motion'));
}

export function MotionPreference() {
  function toggle() {
    const reduced = motionReduced();
    try {
      localStorage.setItem('loomi-motion', reduced ? 'full' : 'reduced');
    } catch { /* Keep the choice for this page even without storage. */ }
    applyMotion(!reduced);
    if (reduced) window.dispatchEvent(new Event('loomi-replay-intro'));
  }

  return <button type="button" className="site-motion" onClick={toggle}>
    <span className="motion-enable"><Play size={12} aria-hidden="true" />Enable animations</span>
    <span className="motion-reduce" title="Reduce animations">
      <Accessibility size={16} aria-hidden="true" /><span className="sr-only">Reduce animations</span>
    </span>
  </button>;
}
