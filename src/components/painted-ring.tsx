/** Uneven painted strokes, rather than a CSS outline or a neon glow. */
export function PaintedRing({tone='green',palette}:{tone?:'green'|'red';palette?:readonly string[]}) {
 const colors=palette||(tone==='red'?['#e95b37','#dc3c25','#a92e1b','#f5835a','#ca4028','#e64c28']:['#b8d66a','#a3c94b','#7eaa2b','#c0d979','#9abd45','#91b540']);
 return <svg className="dish-painted-ring" viewBox="0 0 320 320" fill="none" aria-hidden="true" focusable="false">
  <path d="M160 15C242 10 304 77 305 157C309 240 245 307 162 305C82 310 15 245 15 164C10 85 77 12 160 15Z" stroke={colors[0]} strokeWidth="15" opacity=".45"/>
  <path d="M157 19C233 14 299 78 300 157C303 235 244 301 166 300C86 305 20 244 20 166C16 88 77 21 157 19Z" stroke={colors[1]} strokeWidth="5" opacity=".85"/>
  <path d="M47 81C78 31 130 14 183 23M229 38C280 67 300 116 296 167M290 207C270 262 218 296 165 297M116 289C58 274 22 220 24 169M23 143C27 121 31 108 40 94" stroke={colors[2]} strokeWidth="3" strokeLinecap="round" opacity=".75"/>
  <path d="M89 32C143 5 203 15 246 48M300 116C318 180 291 239 254 268M209 299C143 320 83 298 48 258M14 185C5 133 31 76 68 46" stroke={colors[3]} strokeWidth="4" strokeLinecap="round" opacity=".7"/>
  <path d="M61 58C108 17 177 16 225 42M278 94C306 149 292 211 262 248M211 283C146 306 92 282 62 252M36 213C17 167 31 111 51 82" stroke={colors[4]} strokeWidth="2" strokeLinecap="round" opacity=".55"/>
  <g fill={colors[5]} opacity=".65"><circle cx="62" cy="31" r="3"/><circle cx="49" cy="43" r="1.5"/><circle cx="213" cy="12" r="2.5"/><circle cx="283" cy="61" r="2"/><circle cx="307" cy="211" r="3"/><circle cx="285" cy="263" r="1.7"/><circle cx="111" cy="309" r="2.8"/><circle cx="36" cy="250" r="2"/><circle cx="10" cy="117" r="2.5"/></g>
 </svg>;
}
