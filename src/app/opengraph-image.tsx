import { ImageResponse } from 'next/og';
export const alt = 'The Wok — Chinese Kitchen by the Sea';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Image() { return new ImageResponse(<div style={{ display:'flex', flexDirection:'column', justifyContent:'center', padding:90, width:'100%', height:'100%', background:'#a81732', color:'#ffcb27' }}><div style={{fontSize:32,letterSpacing:8}}>CHINESE KITCHEN BY THE SEA</div><div style={{fontSize:160,fontWeight:900,marginTop:25}}>THE WOK</div><div style={{fontSize:30,color:'#f5eedf',marginTop:30}}>Fresh folds. Fierce fire. Good company.</div></div>, size); }
