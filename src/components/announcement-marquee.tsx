'use client';
import { MotionPreference } from './motion-preference';
import { useState } from 'react';

const announcements=['Emirati kitchen by the sea','Slow-roasted lamb ouzi','Fire, steam & good company','Prawns over charcoal','The art of sharing a table','A little after dark'];
export function AnnouncementMarquee(){
 const [paused,setPaused]=useState(false);
 return <aside className="restaurant-marquee" aria-label="Restaurant announcements" data-paused={paused}>
  <div className="marquee-window"><div className="marquee-track">{[0,1].map(copy=><div className="marquee-content" key={copy} aria-hidden={copy===1?true:undefined}>{announcements.map(message=><span className="marquee-item" key={message}><span>{message}</span><b aria-hidden="true">✦</b></span>)}</div>)}</div>
  </div>
  <MotionPreference/>
  <button className="marquee-toggle" onClick={()=>setPaused(!paused)} aria-label={paused?'Play announcements':'Pause announcements'} aria-pressed={paused}><span aria-hidden="true">{paused?'▷':'Ⅱ'}</span></button>
 </aside>;
}
