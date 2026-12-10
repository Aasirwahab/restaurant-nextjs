/** One locally hosted photographic atlas; each window selects one cutout. */
export const ingredientCells = {
 chilli:0,garlic:1,peanuts:2,sesame:3,scallion:4,ginger:5,cashews:6,pepper:7,
 truffle:8,greens:9,mango:10,pomelo:11,mint:12,prawns:13,noodles:14,rice:15,
} as const;
export type IngredientKey=keyof typeof ingredientCells;
export function IngredientCutout({ingredient}:{ingredient:IngredientKey}) {
 const cell=ingredientCells[ingredient];
 return <span className="ingredient-cutout" aria-hidden="true" style={{backgroundPosition:`${(cell%4)*100/3}% ${Math.floor(cell/4)*100/3}%`}}/>;
}
