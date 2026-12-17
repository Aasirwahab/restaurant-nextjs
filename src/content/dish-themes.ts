export type DishTheme = { light: string; base: string; deep: string };

export const dishThemes:Record<string,DishTheme>={
 bao:{light:'#e6644b',base:'#39387c',deep:'#101436'},
 wontons:{light:'#ff7953',base:'#673565',deep:'#241032'},
 prawns:{light:'#f54931',base:'#722750',deep:'#210f34'},
 greens:{light:'#47bfb5',base:'#17617a',deep:'#0d1f40'},
 duck:{light:'#d46048',base:'#56366f',deep:'#1f103e'},
 rice:{light:'#6485ff',base:'#284997',deep:'#10183d'},
 mango:{light:'#fda244',base:'#924056',deep:'#331533'},
 dandan:{light:'#f98559',base:'#563896',deep:'#191545'},
};
export const dishBackground=(id:string)=>{const t=dishThemes[id]||dishThemes.bao;return `radial-gradient(ellipse 55% 85% at 50% 88%,${t.light} 0%,${t.base} 54%,${t.deep} 100%)`;};
