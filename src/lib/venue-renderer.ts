import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { COUNTER, PLANTS, SPOTS, ZONES, chairsFor } from './floor-plan';
import type { TableOption } from './booking-rules';

export type VenueState={tables:TableOption[];fresh:boolean;pickedId:number|null;focus:string|null;narrow:boolean;spin:number;zoom:number};
export type VenueController={update:(state:VenueState)=>void;dispose:()=>void};
const X=(n:number)=>(n-50)*.24;
const Z=(n:number)=>(n-50)*.168;

/** On-demand WebGL venue. All textures and geometry are local and generated at runtime. */
export function createVenue(host:HTMLDivElement,initial:VenueState,onChoose:(id:number)=>void):VenueController{
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,initial.narrow?1.5:1.75));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.domElement.className='tb-venue-canvas';renderer.domElement.setAttribute('aria-hidden','true');
 host.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#d7d3c8');
 const camera=new THREE.PerspectiveCamera(38,1,.1,160);
 const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();const environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;scene.environmentIntensity=.38;room.dispose();pmrem.dispose();
 const hemi=new THREE.HemisphereLight('#e5edf0','#655344',1.35);scene.add(hemi);
 const sun=new THREE.DirectionalLight('#ffe5c2',2.8);sun.position.set(-13,19,-7);sun.castShadow=true;sun.shadow.mapSize.set(initial.narrow?1024:2048,initial.narrow?1024:2048);Object.assign(sun.shadow.camera,{left:-19,right:19,top:18,bottom:-18,near:1,far:65});sun.shadow.bias=-.0003;sun.shadow.normalBias=.025;sun.shadow.radius=3;scene.add(sun);
 const fill=new THREE.DirectionalLight('#cbdde3',.65);fill.position.set(12,12,10);scene.add(fill);
 const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>();
 function material(color:string,roughness=.7,metalness=0){const m=new THREE.MeshStandardMaterial({color,roughness,metalness});materials.add(m);return m;}
 const walnut=material('#67452e',.45),edge=material('#392c24',.55),brass=material('#ad8750',.3,.75),velvet=material('#752c3e',.85),fabric=material('#a34c54',.9),stone=material('#d9ccb4',.85),ivory=material('#f7edda',.35),green=material('#3d5b3d',.9),greenLight=material('#687b4e',.9),pot=material('#9b8059',.8);
 const glow=new THREE.MeshStandardMaterial({color:'#fff0bb',emissive:'#f5b85a',emissiveIntensity:1.5,roughness:.3});materials.add(glow);
 function mesh(g:THREE.BufferGeometry,m:THREE.Material,parent:THREE.Object3D=scene){geometries.add(g);const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function box(w:number,h:number,d:number,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene,r=.03){const o=mesh(r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/4,h/4,d/4)):new THREE.BoxGeometry(w,h,d),m,parent);o.position.set(x,y,z);return o;}
 function cylinder(rt:number,rb:number,h:number,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene){const o=mesh(new THREE.CylinderGeometry(rt,rb,h,28),m,parent);o.position.set(x,y,z);return o;}
 function grainTexture(){const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d')!;ctx.fillStyle='#a27b51';ctx.fillRect(0,0,512,512);for(let i=0;i<420;i++){const v=Math.sin(i*17.3)*.5+.5;ctx.strokeStyle=`rgba(${v>.5?'237,211,164':'64,35,20'},${.025+v*.07})`;ctx.lineWidth=.5+v*2;ctx.beginPath();for(let x=0;x<=512;x+=8){const y=(i*3.8)%512+Math.sin(x*.016+i*.7)*(2+v*6);if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1);textures.add(t);return t;}
 function surfaceTexture(kind:'stone'|'fabric'|'water'){
  const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d')!;
  ctx.fillStyle=kind==='stone'?'#d7cbb9':kind==='fabric'?'#b8b4af':'#567d83';ctx.fillRect(0,0,512,512);
  if(kind==='fabric'){for(let i=0;i<512;i+=3){ctx.strokeStyle=i%2?'#8c8883':'#ded9d1';ctx.globalAlpha=.25;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,512);ctx.moveTo(0,i);ctx.lineTo(512,i);ctx.stroke();}}
  else for(let i=0;i<(kind==='stone'?90:180);i++){ctx.strokeStyle=kind==='stone'?(i%3?'#9d927d':'#f5ede0'):'#b0c5bd';ctx.globalAlpha=kind==='stone'?.08:.06;ctx.lineWidth=kind==='stone'?.6+(i%4)*.4:1;ctx.beginPath();for(let x=0;x<=512;x+=4){const y=(i*31.7)%512+Math.sin(x*(kind==='stone'?.008:.035)+i)* (kind==='stone'?60:3);if(x)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();}
  ctx.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(kind==='fabric'?5:2,kind==='fabric'?5:2);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());textures.add(t);return t;
 }
 const woodMap=grainTexture();woodMap.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());const wood=new THREE.MeshStandardMaterial({color:'#63432f',map:woodMap,bumpMap:woodMap,bumpScale:.025,roughness:.38});materials.add(wood);
 const stoneMap=surfaceTexture('stone');stone.map=stoneMap;stone.bumpMap=stoneMap;stone.bumpScale=.018;stone.roughness=.65;
 const clothMap=surfaceTexture('fabric');fabric.map=clothMap;fabric.bumpMap=clothMap;fabric.bumpScale=.025;velvet.bumpMap=clothMap;velvet.bumpScale=.018;fabric.color.set('#79414a');velvet.color.set('#4e2531');
 const floorMaterial=new THREE.MeshStandardMaterial({color:'#daceb7',roughness:.9});materials.add(floorMaterial);
 box(24.6,.48,17.4,edge,0,-.34,0,scene,.13);box(24.4,.1,17.2,brass,0,-.06,0,scene,.04);
 box(24,.1,16.8,floorMaterial,0,.02,0,scene,0);
 // Wide timber deck; subtle natural variations rather than a busy checkerboard.
 for(let i=0;i<15;i++){const plankMat=wood.clone();plankMat.color.setHSL(.085,.22,.42+(i%4)*.012);plankMat.roughness=.68;materials.add(plankMat);box(23.94,.08,.49,plankMat,0,.12,-8.1+i*.5,scene,.01);}
 for(let x=-12;x<12;x+=2.4)for(let z=0;z<8.3;z+=2.1){const tile=stone.clone();tile.color.offsetHSL(0,0,((Math.round(x*10+z*10)%5)/5)*.025);materials.add(tile);box(2.385,.025,2.085,tile,x+1.2,.09,z+1.05,scene,.008);}
 // Coast and glass balustrade. The water stays static to keep rendering on demand.
 const waterMap=surfaceTexture('water');const waterMat=new THREE.MeshPhysicalMaterial({color:'#8bb1b5',map:waterMap,bumpMap:waterMap,bumpScale:.08,roughness:.28,metalness:.18,clearcoat:.6});materials.add(waterMat);box(90,.06,70,waterMat,0,-.4,-35,scene,0);
 const glass=new THREE.MeshPhysicalMaterial({color:'#c8dcd8',transparent:true,opacity:.19,roughness:.15,metalness:.05,side:THREE.DoubleSide,depthWrite:false});materials.add(glass);
 for(let i=0;i<12;i++){const x=-11.9+i*2.16;box(.065,1.65,.065,brass,x,.98,-8.35);if(i<11)box(2.08,1.4,.035,glass,x+1.08,.9,-8.35,scene,0);}
 box(24, .075,.09,walnut,0,1.82,-8.35);
 // Cutaway side walls, timber trim and the back bar.
 box(.18,1.4,7.8,stone,-12.1,.7,4.4);box(.23,.08,7.9,brass,-12.1,1.44,4.4);
 box(.25,3.3,8.5,walnut,12.1,1.65,3.9);box(.31,.09,8.6,brass,12.1,3.33,3.9);
 for(let z=0;z<8;z+=.42)box(.12,3,.035,edge,11.94,1.65,z,scene,0);
 for(const y of [1.35,2.35]){box(.42,.10,7.7,walnut,11.8,y,4.1);box(.04,.035,7.4,glow,11.55,y-.07,4.1);for(let j=0;j<18;j++){const bottleMat=material(['#304c3a','#a9864a','#77543d'][j%3],.25,.05);const z=.6+j*.4;const body=cylinder(.065,.075,.29,bottleMat,11.72,y+.2,z);body.castShadow=false;cylinder(.026,.026,.14,brass,11.72,y+.4,z);}}
 const counterX=X(COUNTER.x)+COUNTER.w*.12,counterZ=Z(COUNTER.y)+COUNTER.h*.12;
 box(COUNTER.w*.24,1.25,COUNTER.h*.24,walnut,counterX,.7,counterZ,scene,.06);box(COUNTER.w*.24+.15,.13,COUNTER.h*.24+.15,edge,counterX,1.39,counterZ,scene,.06);
 const barStone=stone.clone();barStone.color.set('#544b42');barStone.roughness=.25;materials.add(barStone);box(COUNTER.w*.24+.2,.07,COUNTER.h*.24+.2,barStone,counterX,1.48,counterZ,scene,.04);
 for(let z=-.5;z<5.4;z+=.28)box(.045,1.15,.04,brass,counterX-COUNTER.w*.12-.025,.72,z,scene,0);
 function plant(x:number,z:number,height=1.8){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cylinder(.3,.22,.5,pot,0,.28,0,g);cylinder(.24,.24,.035,edge,0,.54,0,g);for(let i=0;i<8;i++){const a=i*2.4,stemHeight=height*(.55+(i%3)*.14);const stem=cylinder(.015,.021,stemHeight,walnut,Math.sin(a)*.06,.5+stemHeight/2,Math.cos(a)*.06,g);stem.rotation.z=Math.cos(a)*.16;const leaf=mesh(new THREE.SphereGeometry(1,12,8),i%2?green:greenLight,g);leaf.scale.set(.15,.48,.065);leaf.position.set(Math.sin(a)*.29,.6+stemHeight,Math.cos(a)*.29);leaf.rotation.set(Math.sin(a)*.6, a,Math.cos(a)*.6);}}
 for(const p of PLANTS)plant(X(p.x),Z(p.y),p.y<50?1.35:1.7);
 // Low planted partitions leave the central path open.
 for(const [x,w] of [[-6.8,10.4],[6.8,10.4]]){box(w,.43,.48,walnut,x,.28,-.3);box(w,.12,.54,green,x,.53,-.3);for(let i=0;i<18;i++){const leaf=mesh(new THREE.SphereGeometry(.17,8,6),i%2?green:greenLight);leaf.scale.set(1,.7,1);leaf.position.set(x-w/2+.3+i*w/18,.64,-.3+Math.sin(i)*.08);}}
 // Layered lounge rug.
 const rugMaterial=material('#512832',.98);rugMaterial.bumpMap=clothMap;rugMaterial.bumpScale=.035;const rug=mesh(new THREE.CircleGeometry(2.7,64),rugMaterial);rug.rotation.x=-Math.PI/2;rug.position.set(X(SPOTS.L1.x),.12,Z(SPOTS.L1.y));rug.receiveShadow=true;const rugTrim=mesh(new THREE.RingGeometry(2.46,2.49,64),brass);rugTrim.rotation.x=-Math.PI/2;rugTrim.position.copy(rug.position).y=.125;
 function chair(parent:THREE.Object3D,x:number,z:number,a:number,stool=false){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=-a*Math.PI/180;parent.add(g);const seatY=stool?1:.65;if(stool){cylinder(.24,.23,.12,velvet,0,seatY,0,g);cylinder(.045,.055,seatY-.1,brass,0,seatY/2,0,g);cylinder(.23,.27,.045,edge,0,.05,0,g);return;}
  box(.58,.14,.54,velvet,0,seatY-.02,0,g,.09);box(.52,.10,.48,fabric,0,seatY+.065,0,g,.08);const back=box(.59,.57,.14,velvet,0,seatY+.32,-.24,g,.09);back.rotation.x=-.12;box(.48,.4,.045,fabric,0,seatY+.32,-.145,g,.02);for(const xx of [-.2,.2])for(const zz of [-.18,.18])cylinder(.023,.018,.58,brass,xx,.32,zz,g);box(.045,.18,.42,walnut,-.27,.83,0,g,.02);box(.045,.18,.42,walnut,.27,.83,0,g,.02);
 }
 // Add independent bar stools against the counter.
 for(let z=1;z<7;z+=1.25)chair(scene,counterX-COUNTER.w*.12-.6,z,-90,true);
 const tableGroups=new Map<number,THREE.Group>(),tops=new Map<number,THREE.Mesh>(),rings=new Map<number,THREE.Mesh>();
 const hitTargets:THREE.Object3D[]=[];const labelLayer=document.createElement('div');labelLayer.className='tb-venue-labels';host.append(labelLayer);
 const labels=new Map<number,HTMLButtonElement>();let state=initial;let disposed=false,frame=0;
 const leaderLayer=document.createElementNS('http://www.w3.org/2000/svg','svg');leaderLayer.classList.add('tb-venue-leaders');leaderLayer.setAttribute('aria-hidden','true');host.insertBefore(leaderLayer,labelLayer);const leaders=new Map<number,SVGLineElement>();
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const shadowContext=shadowCanvas.getContext('2d')!;const shadowGradient=shadowContext.createRadialGradient(64,64,12,64,64,64);shadowGradient.addColorStop(0,'rgba(26,17,12,.34)');shadowGradient.addColorStop(.55,'rgba(26,17,12,.17)');shadowGradient.addColorStop(1,'rgba(26,17,12,0)');shadowContext.fillStyle=shadowGradient;shadowContext.fillRect(0,0,128,128);const shadowTexture=new THREE.CanvasTexture(shadowCanvas);textures.add(shadowTexture);const contactMaterial=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});materials.add(contactMaterial);
 const glassware=new THREE.MeshPhysicalMaterial({color:'#fff9ed',transparent:true,opacity:.38,roughness:.08,metalness:.05,side:THREE.DoubleSide});materials.add(glassware);
 const labelPoints=new Map<number,THREE.Vector3>();
 function addTable(t:TableOption){const spot=SPOTS[t.label];if(!spot)return;const g=new THREE.Group();g.position.set(X(spot.x),.13,Z(spot.y));scene.add(g);tableGroups.set(t.id,g);const w=spot.w*.24,d=spot.h*.24,h=spot.stools?1.3:.98;
  const contact=mesh(new THREE.PlaneGeometry(w+1.8,d+1.8),contactMaterial,g);contact.rotation.x=-Math.PI/2;contact.position.y=.055;contact.castShadow=false;contact.receiveShadow=false;contact.userData.pickable=false;
  cylinder(.075,.12,h-.12,brass,0,h/2,0,g);cylinder(Math.min(w,d)*.24,Math.min(w,d)*.26,.055,edge,0,.035,0,g);
  let top:THREE.Mesh;if(spot.shape==='round')top=cylinder(w/2,w/2,.10,wood,0,h,0,g);else top=box(w,.1,d,wood,0,h,0,g,.09);tops.set(t.id,top);
  const ring=mesh(spot.shape==='round'?new THREE.RingGeometry(w*.68,w*.71,64):new THREE.RingGeometry(Math.max(w,d)*.6,Math.max(w,d)*.62,64),new THREE.MeshBasicMaterial({color:'#f1bd34',side:THREE.DoubleSide}),g);materials.add(ring.material as THREE.Material);ring.rotation.x=-Math.PI/2;ring.position.y=.065;ring.visible=false;ring.userData.pickable=false;rings.set(t.id,ring);
  if(spot.sofa){for(let i=0;i<7;i++){const a=.3+i*Math.PI*1.6/6;const s=new THREE.Group();g.add(s);s.position.set(Math.cos(a)*1.55,0,Math.sin(a)*1.55);s.rotation.y=-a-Math.PI/2;box(.78,.3,.73,velvet,0,.48,0,s,.14);box(.79,.65,.15,fabric,0,.85,-.32,s,.09);box(.14,.38,.7,velvet,-.36,.7,0,s,.07);}}
  else for(const c of chairsFor(spot,t.seats))chair(g,c.dx*.24,c.dy*.24,c.a,spot.stools);
  for(let i=0;i<t.seats;i++){const a=i*2*Math.PI/t.seats,row=Math.ceil(t.seats/2),inRow=i<row?row:t.seats-row,j=i<row?i:i-row;const px=spot.shape==='round'?Math.sin(a)*w*.3:-w/2+w*(j+.5)/inRow;const pz=spot.shape==='round'?Math.cos(a)*d*.3:(i<row?-1:1)*d*.26;cylinder(.16,.16,.014,brass,px,h+.065,pz,g);cylinder(.147,.14,.026,ivory,px,h+.08,pz,g);cylinder(.108,.11,.012,ivory,px,h+.098,pz,g);const napkin=box(.12,.018,.17,ivory,px,h+.114,pz,g,.006);napkin.rotation.y=.25;for(const dx of [-.205,.205]){box(.018,.008,.23,brass,px+dx,h+.068,pz,g,.004);}cylinder(.055,.035,.12,glassware,px+.15,h+.22,pz-.14,g);cylinder(.009,.009,.09,glassware,px+.15,h+.12,pz-.14,g);cylinder(.045,.045,.009,glassware,px+.15,h+.075,pz-.14,g);}
  cylinder(.075,.08,.15,brass,0,h+.12,0,g);cylinder(.056,.056,.10,glow,0,h+.22,0,g);
  g.traverse(o=>{if(o instanceof THREE.Mesh&&o.userData.pickable!==false){o.userData.tableId=t.id;hitTargets.push(o);}});
  const label=document.createElement('button');label.type='button';label.className='tb-venue-marker';label.dataset.tableLabel=t.label;label.addEventListener('click',e=>{e.stopPropagation();const option=state.tables.find(x=>x.id===t.id);if(state.fresh&&option?.state==='free')onChoose(t.id);});labelLayer.append(label);labels.set(t.id,label);labelPoints.set(t.id,new THREE.Vector3(g.position.x,h+1.1,g.position.z));
  const line=document.createElementNS('http://www.w3.org/2000/svg','line');leaderLayer.append(line);leaders.set(t.id,line);
 }
 for(const t of initial.tables)addTable(t);
 // Table labels can arrive after the first availability request.
 const normalTop=wood;const selectedTop=wood.clone();selectedTop.color.set('#936837');materials.add(selectedTop);const unavailableTop=wood.clone();unavailableTop.color.set('#635a4c');materials.add(unavailableTop);const unsuitableTop=wood;
 const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();let pointerStart:{x:number;y:number}|null=null;
 let viewWidth=0,viewHeight=0,viewRatio=renderer.getPixelRatio();
 function pointerDown(e:PointerEvent){pointerStart={x:e.clientX,y:e.clientY};}
 function click(e:MouseEvent){if(!pointerStart||Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>8)return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(hitTargets,false).find(h=>h.object.visible&&tableGroups.get(h.object.userData.tableId)?.visible);const id=hit?.object.userData.tableId;const t=state.tables.find(t=>t.id===id);if(state.fresh&&t?.state==='free')onChoose(t.id);}
 renderer.domElement.addEventListener('pointerdown',pointerDown);renderer.domElement.addEventListener('click',click);
 function draw(){frame=0;if(disposed||!host.clientWidth)return;const width=host.clientWidth,height=host.clientHeight,ratio=Math.min(devicePixelRatio,state.narrow?1.5:1.75);if(ratio!==viewRatio){renderer.setPixelRatio(ratio);viewRatio=ratio;}if(width!==viewWidth||height!==viewHeight){renderer.setSize(width,height,false);viewWidth=width;viewHeight=height;}camera.aspect=width/height;leaderLayer.setAttribute('viewBox',`0 0 ${width} ${height}`);
  const zone=ZONES.find(z=>z.name===state.focus);const target=new THREE.Vector3(zone?X(zone.x+zone.w/2):0,0,zone?Z(zone.y+zone.h/2):0);
  const subjectWidth=zone?zone.w*.24+1.5:27;const subjectDepth=zone?zone.h*.168+2:19;
  const distance=Math.max(subjectWidth/(2*Math.tan(THREE.MathUtils.degToRad(19))*camera.aspect),subjectDepth*1.4)/state.zoom;
  const theta=THREE.MathUtils.degToRad(state.spin*.7+10);camera.position.set(target.x+Math.sin(theta)*distance*.72,distance*.76,target.z+Math.cos(theta)*distance*.9);camera.lookAt(target.x,.2,target.z);camera.updateProjectionMatrix();
  renderer.render(scene,camera);
  // Keep every visible marker inside the map and separate nearby tap targets.
  const placed:{x:number;y:number;w:number;h:number}[]=[];
  const projected=[...labels].map(([id,label])=>({id,label,point:labelPoints.get(id)!.clone().project(camera)})).sort((a,b)=>a.point.y-b.point.y);
  for(const {id,label,point} of projected){const visible=tableGroups.get(id)?.visible&&Math.abs(point.x)<1.1&&Math.abs(point.y)<1.1&&point.z<1;label.style.display=visible?'flex':'none';const line=leaders.get(id)!;line.style.display=visible?'':'none';if(!visible)continue;
   const w=label.offsetWidth,h=label.offsetHeight;let x=Math.max(w/2+4,Math.min(width-w/2-4,(point.x*.5+.5)*width)),y=Math.max(h+4,Math.min(height-4,(-point.y*.5+.5)*height));
   const clear=(cx:number,cy:number)=>!placed.some(p=>Math.abs(p.x-cx)<(p.w+w)/2+3&&cy-h<p.y+3&&cy>p.y-p.h-3);
   if(!clear(x,y)){let nearest:{x:number;y:number;distance:number}|undefined;for(let cy=h+4;cy<=height-4;cy+=8)for(let cx=w/2+4;cx<=width-w/2-4;cx+=8){const distance=(cx-x)**2+(cy-y)**2;if((!nearest||distance<nearest.distance)&&clear(cx,cy))nearest={x:cx,y:cy,distance};}if(nearest){x=nearest.x;y=nearest.y;}}
   label.style.left=`${x}px`;label.style.top=`${y}px`;placed.push({x,y,w,h});
   const anchor=labelPoints.get(id)!.clone();anchor.y-=1.05;anchor.project(camera);line.setAttribute('x1',String((anchor.x*.5+.5)*width));line.setAttribute('y1',String((-anchor.y*.5+.5)*height));line.setAttribute('x2',String(x));line.setAttribute('y2',String(y));line.dataset.selected=String(state.pickedId===id);
  }
 }
 function schedule(){if(!frame&&!disposed)frame=requestAnimationFrame(draw);}
 function update(next:VenueState){state=next;for(const t of state.tables){if(!tableGroups.has(t.id))addTable(t);const g=tableGroups.get(t.id),top=tops.get(t.id),label=labels.get(t.id);if(!g||!top||!label)continue;g.visible=!state.narrow||!state.focus||state.focus===t.area;const selected=t.id===state.pickedId,status=state.fresh?t.state:'idle';top.material=selected?selectedTop:status==='taken'?unavailableTop:status==='small'||status==='large'?unsuitableTop:normalTop;rings.get(t.id)!.visible=selected;label.disabled=status!=='free';label.setAttribute('aria-pressed',String(selected));label.setAttribute('aria-label',`Table ${t.label}, ${t.area}, ${t.seats} seats, ${selected?'selected':status==='free'?'free':status==='taken'?'taken':status==='idle'?'choose a time first':'unavailable for your group'}`);label.dataset.state=selected?'selected':status;label.replaceChildren();const name=document.createElement('strong');name.textContent=t.label;const seats=document.createElement('small');seats.textContent=`${t.seats} seats`;label.append(name,seats);if(selected){const check=document.createElement('span');check.textContent='✓';check.className='marker-check';label.append(check);}}
  schedule();}
 const resize=new ResizeObserver(schedule);resize.observe(host);update(initial);
 const contextLost=(event:Event)=>{event.preventDefault();host.dispatchEvent(new Event('venue-error'));};renderer.domElement.addEventListener('webglcontextlost',contextLost);
 return{update,dispose(){disposed=true;cancelAnimationFrame(frame);resize.disconnect();renderer.domElement.removeEventListener('pointerdown',pointerDown);renderer.domElement.removeEventListener('click',click);renderer.domElement.removeEventListener('webglcontextlost',contextLost);for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();environment.dispose();renderer.dispose();renderer.domElement.remove();labelLayer.remove();leaderLayer.remove();}};
}
