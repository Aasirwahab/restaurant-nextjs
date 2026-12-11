'use client';
import type { TableOption } from '@/lib/booking-rules';

const ROOMS=[
 {name:'Sunset deck',x:16,y:52},
 {name:'Terrace',x:312,y:52},
 {name:'Lounge',x:16,y:364},
 {name:'Bar counter',x:312,y:364},
];

/** A simple, keyboard-accessible floor plan using the same live tables as the 3D venue. */
export default function VenuePlan({tables,fresh,pickedId,focus,onChoose}:{tables:TableOption[];fresh:boolean;pickedId:number|null;focus:string|null;onChoose:(id:number)=>void}){
 const room=ROOMS.find(r=>r.name===focus);
 const viewBox=room?`${room.x-8} ${room.y-8} 288 312`:'0 0 600 712';
 return <div className="tb-plan"><svg viewBox={viewBox} role="group" aria-label="Restaurant table map. Choose an available table.">
  {!room&&<><rect className="plan-sea" x="16" y="8" width="568" height="32" rx="10"/><text className="plan-direction" x="300" y="32" textAnchor="middle">Sea view</text><path className="plan-aisle" d="M300 46V670"/><text className="plan-direction" x="300" y="700" textAnchor="middle">Entrance</text></>}
  {ROOMS.filter(r=>!room||r.name===room.name).map(r=><g key={r.name}>
   <rect className="plan-room" x={r.x} y={r.y} width="272" height="296" rx="18"/>
   <text className="plan-room-title" x={r.x+16} y={r.y+36}>{r.name}</text>
   {tables.filter(t=>t.area===r.name).sort((a,b)=>a.label.localeCompare(b.label)).map((t,i)=>{
    const x=r.x+8+(i%2)*128,y=r.y+58+Math.floor(i/2)*120,selected=pickedId===t.id,state=fresh?t.state:'idle',enabled=state==='free';
    const label=`Table ${t.label}, ${t.area}, ${t.seats} seats, ${selected?'selected':state==='free'?'free':state==='taken'?'taken':state==='idle'?'choose a time first':'unavailable for your group'}`;
    return <g key={t.id} className="plan-table" data-state={selected?'selected':state} data-table-label={t.label} role="button" tabIndex={enabled?0:-1} aria-label={label} aria-pressed={selected} aria-disabled={!enabled} onClick={()=>{if(enabled)onChoose(t.id);}} onKeyDown={e=>{if(enabled&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onChoose(t.id);}}} transform={`translate(${x} ${y})`}>
     <rect className="plan-hit" width="124" height="116" rx="15"/>
     <rect className="plan-chair" x="43" y="3" width="34" height="12" rx="5"/><rect className="plan-chair" x="43" y="95" width="34" height="12" rx="5"/>
     {t.seats>2&&<><rect className="plan-chair" x="5" y="37" width="12" height="34" rx="5"/><rect className="plan-chair" x="103" y="37" width="12" height="34" rx="5"/></>}
     <rect className="plan-top" x="18" y="17" width="84" height="76" rx={t.seats<=4?28:12}/>
     <text className="plan-id" x="60" y="51" textAnchor="middle">{t.label}</text><text className="plan-capacity" x="60" y="77" textAnchor="middle">{t.seats} seats</text>
     {selected&&<g className="plan-check"><circle cx="104" cy="20" r="13"/><path d="m98 20 4 4 8-9"/></g>}
    </g>;
   })}
  </g>)}
 </svg></div>;
}
