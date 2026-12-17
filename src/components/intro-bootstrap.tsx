// Run before hydration so browser scroll restoration cannot bypass a hard reload intro.
export const introReloadScript=`(function(){
  var preference;
  try { preference=localStorage.getItem('loomi-motion'); } catch {}
  var reduced=preference==='reduced';
  document.documentElement.dataset.motion=reduced?'reduced':'full';
  var n=performance.getEntriesByType('navigation')[0];
  if(location.pathname==='/'&&n&&n.type==='reload'&&!reduced){
   history.scrollRestoration='manual';
   scrollTo({top:0,left:0,behavior:'instant'});
   addEventListener('load',function(){if(document.querySelector('.opening-sequence'))scrollTo({top:0,left:0,behavior:'instant'});},{once:true});
  }
 })();`;
