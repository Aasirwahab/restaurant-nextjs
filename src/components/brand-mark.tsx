/** Lightweight vector reconstruction of the wok, flame and chopstick wordmark. */
export function BrandMark({ className = '' }: { className?: string }) {
 return <svg className={`brand-mark ${className}`} viewBox="0 0 260 180" fill="none" aria-hidden="true" focusable="false">
  <g className="brand-the" fill="currentColor">
   <g transform="translate(7 8) scale(.62 .88)">
   <path d="M15 35 56 32 57 40 41 42 42 66 31 67 30 42 16 44ZM61 33 71 32 72 43 86 42 86 30 96 29 98 63 87 64 87 51 73 53 74 65 63 66ZM104 29 132 27 132 36 114 38 114 42 129 40 130 48 115 50 115 55 134 53 135 61 105 64Z"/>
   </g>
  </g>
  <path className="brand-w" fill="currentColor" d="M18 76 36 73 38 108 47 94 48 73 64 70 68 104 78 86 75 69 91 68 96 94 81 127 65 142 53 124 42 142 22 127Z"/>
  <g className="brand-pan" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
   <path d="M109 105C115 145 173 150 187 103" strokeWidth="13"/>
   <path d="M109 104C119 93 165 91 187 103" strokeWidth="4"/>
   <path d="m184 103 56-57" strokeWidth="9"/>
   <path d="m101 114-8 1 4 14 13 3" strokeWidth="5"/>
  </g>
  <g className="brand-chopsticks" stroke="currentColor" strokeWidth="5" strokeLinecap="round"><path d="m178 83 53-52"/><path d="m191 88 57-47"/></g>
  <path className="brand-k" fill="currentColor" d="m198 94 15-4 1 17 19-22 15 10-22 23 25 23-17 8-21-24 1 22-18 1Z"/>
  <g className="brand-flame"><path fill="#b73f23" d="M151 21c-4 27 28 36 25 64-2 18-14 28-29 25-17-3-26-15-21-31 3-9 11-18 9-29 12 8 8 21 10 25 10-15-4-30 6-54Z"/><path fill="#ef7939" d="M151 37c2 25 24 33 17 53-4 12-18 17-27 10-9-8-5-18-1-25 1 9 3 15 8 16 10-11-6-29 3-54Z"/><path fill="#ffbc66" d="M154 70c4 11 15 19 4 29-8 6-14-1-12-7 4 6 10 0 8-5-2-7-5-11 0-17Z"/></g>
 </svg>;
}
