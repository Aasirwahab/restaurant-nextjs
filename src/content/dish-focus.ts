import type { IngredientKey } from '@/components/ingredient-cutout';
export type FocusIngredient={key:IngredientKey;label:string;note:string};
type FocusProfile={lead:string;accent:string;flavour:string;levels:number[];ingredients:FocusIngredient[]};
// Draft sensory profiles for the supplied design concept, pending kitchen review.
const chilli={key:'chilli',label:'Red chilli',note:'Sliced heat'} as const;
const garlic={key:'garlic',label:'Garlic',note:'Fresh cloves'} as const;
const sesame={key:'sesame',label:'Sesame',note:'Toasted seeds'} as const;
const scallion={key:'scallion',label:'Scallion',note:'Fresh finish'} as const;
const ginger={key:'ginger',label:'Ginger',note:'Freshly sliced'} as const;
export const focusProfiles:Record<string,FocusProfile>={
 wontons:{lead:'Red oil',accent:'Wontons',flavour:'Fiery, tangy, nutty',levels:[4,4,1,4,1],ingredients:[chilli,garlic,{key:'peanuts',label:'Peanuts',note:'Roasted crunch'},sesame,scallion]},
 prawns:{lead:'Kung pao',accent:'Prawns',flavour:'Bold, smoky, numbing',levels:[4,5,2,3,5],ingredients:[{key:'prawns',label:'Tiger prawns',note:'Tender & juicy'},chilli,{key:'cashews',label:'Cashews',note:'Roasted crunch'},{key:'pepper',label:'Sichuan pepper',note:'A little tingle'},scallion,garlic]},
 bao:{lead:'Truffle',accent:'Xiao long bao',flavour:'Delicate, earthy, savoury',levels:[1,5,1,2,0],ingredients:[{key:'truffle',label:'Black truffle',note:'Earthy aroma'},ginger,scallion]},
 duck:{lead:'Cantonese',accent:'Roast duck',flavour:'Rich, fragrant, lacquered',levels:[1,5,3,2,3],ingredients:[scallion,ginger,{key:'pepper',label:'Sichuan pepper',note:'Warm spice'},garlic]},
 rice:{lead:'XO prawn',accent:'Fried rice',flavour:'Smoky, savoury, golden',levels:[2,5,1,1,5],ingredients:[{key:'rice',label:'Jasmine rice',note:'Fragrant grains'},{key:'prawns',label:'Prawns',note:'Tender & juicy'},scallion,garlic]},
 mango:{lead:'Mango pomelo',accent:'Sago',flavour:'Bright, silky, refreshing',levels:[0,1,5,3,0],ingredients:[{key:'mango',label:'Mango',note:'Fresh & sweet'},{key:'pomelo',label:'Pomelo',note:'Citrus sparkle'},{key:'mint',label:'Mint',note:'Cool finish'}]},
 greens:{lead:'Garlic baby',accent:'Pak choi',flavour:'Fresh, garlicky, charred',levels:[2,3,1,1,4],ingredients:[{key:'greens',label:'Baby pak choi',note:'Fresh greens'},garlic,chilli,sesame]},
 dandan:{lead:'Dan dan',accent:'Noodles',flavour:'Nutty, spicy, comforting',levels:[4,4,1,3,2],ingredients:[{key:'noodles',label:'Noodles',note:'Springy strands'},chilli,{key:'peanuts',label:'Peanuts',note:'Roasted crunch'},sesame,scallion]},
};
