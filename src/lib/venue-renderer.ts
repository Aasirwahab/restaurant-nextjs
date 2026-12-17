import type { TableOption } from './booking-rules';

export type VenueState={tables:TableOption[];fresh:boolean;pickedId:number|null;focus:string|null;narrow:boolean;spin:number;zoom:number};
export type VenueController={update:(state:VenueState)=>void;dispose:()=>void};
export type VenueFrame={width:number;height:number;ratio:number;state:VenueState};
type Marker={id:number;x:number;y:number;ax:number;ay:number;visible:boolean};
export type VenueRequest=
 | {type:'init';canvas:OffscreenCanvas;frame:VenueFrame}
 | {type:'draw';frame:VenueFrame}
 | {type:'choose';x:number;y:number};
export type VenueResponse=
 | {type:'drawn';width:number;height:number;markers:Marker[]}
 | {type:'choose';id:number}
 | {type:'failed'};

/** Only the accessible buttons and their connectors are laid out on the main thread. */
export function createVenue(host:HTMLDivElement,initial:VenueState,onChoose:(id:number)=>void,onReady:()=>void):VenueController{
 const canvas=document.createElement('canvas');
 canvas.className='tb-venue-canvas';
 canvas.setAttribute('aria-hidden','true');
 const offscreen=canvas.transferControlToOffscreen();
 const worker=new Worker(new URL('./venue.worker.ts',import.meta.url),{type:'module'});
 host.append(canvas);
 const labelLayer=document.createElement('div');labelLayer.className='tb-venue-labels';host.append(labelLayer);
 const labels=new Map<number,HTMLButtonElement>();let state=initial;let disposed=false,frame=0;
 const leaderLayer=document.createElementNS('http://www.w3.org/2000/svg','svg');leaderLayer.classList.add('tb-venue-leaders');leaderLayer.setAttribute('aria-hidden','true');host.insertBefore(leaderLayer,labelLayer);const leaders=new Map<number,SVGLineElement>();
 function addLabel(t:TableOption){
    const label=document.createElement('button');label.type='button';label.className='tb-venue-marker';label.dataset.tableLabel=t.label;label.addEventListener('click',e=>{e.stopPropagation();const option=state.tables.find(x=>x.id===t.id);if(state.fresh&&option?.state==='free')onChoose(t.id);});labelLayer.append(label);labels.set(t.id,label);
  const line=document.createElementNS('http://www.w3.org/2000/svg','line');leaderLayer.append(line);leaders.set(t.id,line);
 }
 function position({width,height,markers}:Extract<VenueResponse,{type:'drawn'}>){
  leaderLayer.setAttribute('viewBox',`0 0 ${width} ${height}`);
  const placed:{x:number;y:number;w:number;h:number}[]=[];
  const projected=markers.sort((a,b)=>a.y-b.y);
  for(const point of projected){
   const label=labels.get(point.id),line=leaders.get(point.id);
   if(!label||!line)continue;
   label.style.display=point.visible?'flex':'none';
   line.style.display=point.visible?'':'none';
  }
  // Measure all labels together before changing any positions.
  const sizes=projected.flatMap(point=>{
   const label=labels.get(point.id);
   return point.visible&&label?[{point,label,w:label.offsetWidth,h:label.offsetHeight}]:[];
  });
  for(const {point,label,w,h} of sizes){
   const id=point.id,line=leaders.get(id)!;
   let x=Math.max(w/2+4,Math.min(width-w/2-4,(point.x*.5+.5)*width)),y=Math.max(h+4,Math.min(height-4,(-point.y*.5+.5)*height));
   const clear=(cx:number,cy:number)=>!placed.some(p=>Math.abs(p.x-cx)<(p.w+w)/2+3&&cy-h<p.y+3&&cy>p.y-p.h-3);
   if(!clear(x,y)){let nearest:{x:number;y:number;distance:number}|undefined;for(let cy=h+4;cy<=height-4;cy+=8)for(let cx=w/2+4;cx<=width-w/2-4;cx+=8){const distance=(cx-x)**2+(cy-y)**2;if((!nearest||distance<nearest.distance)&&clear(cx,cy))nearest={x:cx,y:cy,distance};}if(nearest){x=nearest.x;y=nearest.y;}}
   label.style.left=`${x}px`;label.style.top=`${y}px`;placed.push({x,y,w,h});
   line.setAttribute('x1',String((point.ax*.5+.5)*width));line.setAttribute('y1',String((-point.ay*.5+.5)*height));line.setAttribute('x2',String(x));line.setAttribute('y2',String(y));line.dataset.selected=String(state.pickedId===id);
  }
 }
 let pointerStart:{x:number;y:number}|null=null;
 function pointerDown(e:PointerEvent){pointerStart={x:e.clientX,y:e.clientY};}
 function click(e:MouseEvent){
  if(!pointerStart||Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>8)return;
  const rect=canvas.getBoundingClientRect();
  worker.postMessage({type:'choose',x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2} satisfies VenueRequest);
 }
 canvas.addEventListener('pointerdown',pointerDown);
 canvas.addEventListener('click',click);
 // Keep at most one frame in flight, even when dragging during shader compilation.
 let started=false,busy=false,dirty=false,ready=false;
 function draw(){
  frame=0;
  const width=host.clientWidth,height=host.clientHeight;
  if(disposed||busy||!width||!height)return;
  busy=true;
  dirty=false;
  const view={width,height,ratio:Math.min(devicePixelRatio,state.narrow?1.5:1.75),state};
  if(!started){
   started=true;
   worker.postMessage({type:'init',canvas:offscreen,frame:view} satisfies VenueRequest,[offscreen]);
  }else worker.postMessage({type:'draw',frame:view} satisfies VenueRequest);
 }
 function schedule(){
  dirty=true;
  if(!frame&&!busy&&!disposed)frame=requestAnimationFrame(draw);
 }
 function fail(){if(!disposed)host.dispatchEvent(new Event('venue-error'));}
 worker.onerror=fail;
 worker.onmessage=({data}:MessageEvent<VenueResponse>)=>{
  if(disposed)return;
  if(data.type==='failed'){fail();return;}
  if(data.type==='choose'){
   if(state.fresh&&state.tables.some(t=>t.id===data.id&&t.state==='free'))onChoose(data.id);
   return;
  }
  busy=false;
  position(data);
  if(!ready){ready=true;onReady();}
  if(dirty)schedule();
 };
 function update(next:VenueState){
  const previous=state;
  state=next;
  if(labels.size&&previous.tables===next.tables&&previous.fresh===next.fresh&&previous.pickedId===next.pickedId){
   schedule();
   return;
  }
  for(const t of state.tables){
   if(!labels.has(t.id))addLabel(t);
   const label=labels.get(t.id)!;
   const selected=t.id===state.pickedId,status=state.fresh?t.state:'idle';
   label.disabled=status!=='free';label.setAttribute('aria-pressed',String(selected));label.setAttribute('aria-label',`Table ${t.label}, ${t.area}, ${t.seats} seats, ${selected?'selected':status==='free'?'free':status==='taken'?'taken':status==='idle'?'choose a time first':'unavailable for your group'}`);label.dataset.state=selected?'selected':status;label.replaceChildren();const name=document.createElement('strong');name.textContent=t.label;const seats=document.createElement('small');seats.textContent=`${t.seats} seats`;label.append(name,seats);if(selected){const check=document.createElement('span');check.textContent='✓';check.className='marker-check';label.append(check);}}
  schedule();
 }
 const resize=new ResizeObserver(schedule);resize.observe(host);update(initial);
 return {update,dispose(){
  disposed=true;
  cancelAnimationFrame(frame);
  resize.disconnect();
  worker.terminate();
  canvas.removeEventListener('pointerdown',pointerDown);
  canvas.removeEventListener('click',click);
  canvas.remove();
  labelLayer.remove();
  leaderLayer.remove();
 }};
}
