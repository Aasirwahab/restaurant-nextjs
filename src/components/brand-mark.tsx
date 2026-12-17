/** Keep the original animation hooks for the opening sequence. */
export function BrandMark({ className = '' }: { className?: string }) {
 return <svg className={`brand-mark ${className}`} viewBox="0 0 260 180" fill="none" aria-hidden="true" focusable="false">
  <g transform="rotate(-4 130 100)">
   <path className="brand-the" fill="currentColor" d="M109 61Q78 65 69 34Q103 32 109 61M158 59Q165 32 196 35Q186 64 158 59"/>
   <g className="brand-w" fill="currentColor" fillRule="evenodd">
    <path d="M5 76H23V127H45V144H5Z"/>
    <path d="M45 110Q45 74 72 74T99 110T72 146T45 110M63 110Q63 131 72 131T81 110T72 89T63 110"/>
   </g>
   <ellipse className="brand-pan" cx="134" cy="110" rx="25" ry="28" stroke="currentColor" strokeWidth="13"/>
   <g className="brand-chopsticks" stroke="#ffae52" strokeWidth="5" strokeLinecap="round">
    <path d="M134 96V124M122 103L146 117M122 117L146 103"/>
   </g>
   <path className="brand-k" fill="currentColor" d="M170 144V76H190L201 105L212 76H232V144H215V106L204 132H198L187 106V144ZM238 76H255V144H238Z"/>
   <g transform="translate(30 -6) scale(.69)"><g className="brand-flame"><path fill="#a23c21" d="M151 21c-4 27 28 36 25 64-2 18-14 28-29 25-17-3-26-15-21-31 3-9 11-18 9-29 12 8 8 21 10 25 10-15-4-30 6-54Z"/><path fill="#ff833b" d="M151 37c2 25 24 33 17 53-4 12-18 17-27 10-9-8-5-18-1-25 1 9 3 15 8 16 10-11-6-29 3-54Z"/><path fill="#ffcd89" d="M154 70c4 11 15 19 4 29-8 6-14-1-12-7 4 6 10 0 8-5-2-7-5-11 0-17Z"/></g></g>
  </g>
 </svg>;
}
