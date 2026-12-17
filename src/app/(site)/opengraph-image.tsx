import { ImageResponse } from 'next/og';
export const alt = 'Loomi — Emirati Kitchen by the Sea';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Image() { return new ImageResponse(<div style={{ display:'flex', flexDirection:'column', justifyContent:'center', padding:90, width:'100%', height:'100%', background:'#20265b', color:'#ffae52' }}><div style={{fontSize:32,letterSpacing:8}}>EMIRATI KITCHEN BY THE SEA</div><div style={{fontSize:160,fontWeight:900,marginTop:25}}>LOOMI</div><div style={{fontSize:30,color:'#fff6e7',marginTop:30}}>Warm spices. Fierce fire. Good company.</div></div>, size); }
