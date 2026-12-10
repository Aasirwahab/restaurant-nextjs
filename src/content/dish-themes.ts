type DishTheme={light:string;base:string;deep:string;ring:readonly string[]};
export const dishThemes:Record<string,DishTheme>={
 bao:{light:'#a51a3c',base:'#850b2b',deep:'#590c20',ring:['#b8d66a','#a3c94b','#7eaa2b','#c0d979','#9abd45','#91b540']},
 wontons:{light:'#8b3f20',base:'#66250f',deep:'#351409',ring:['#e95b37','#dc3c25','#a92e1b','#f5835a','#ca4028','#e64c28']},
 prawns:{light:'#9b5424',base:'#713512',deep:'#3c1d0d',ring:['#f89a42','#ed7629','#bf501b','#ffc078','#d86520','#ed8a33']},
 greens:{light:'#49734b',base:'#2b4c35',deep:'#152c22',ring:['#b2d478','#85b74d','#507e29','#c5e29b','#739c41','#99c55f']},
 duck:{light:'#81384c',base:'#542339',deep:'#2d1424',ring:['#e898a6','#cf6c80','#a63f5b','#f2bdc6','#bf5c76','#d28194']},
 rice:{light:'#a57838',base:'#795122',deep:'#40270e',ring:['#ecca68','#d9b044','#a88023','#f5dfa1','#c19939','#d8b652']},
 mango:{light:'#a47826',base:'#76501b',deep:'#402b10',ring:['#ffdb62','#efbd31','#c88e14','#ffe99b','#e4aa24','#f4cb43']},
 dandan:{light:'#9f4831',base:'#742b1b',deep:'#3e190f',ring:['#ec9d67','#da7946','#aa492a','#f7c29a','#c66b3c','#e48b52']},
};
export const dishBackground=(id:string)=>{const t=dishThemes[id]||dishThemes.bao;return `radial-gradient(ellipse at 18% 10%,${t.light} 0%,${t.base} 40%,${t.deep} 100%)`;};
