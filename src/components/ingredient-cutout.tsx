/** One locally hosted photographic atlas; each window selects one cutout. */
export const ingredientCells = {
 chilli:0, garlic:1, cheese:2, sesame:3, onion:4, ginger:5, almonds:6, spice:7, loomi:8, lime:9, dates:10, lemon:11, mint:12, prawns:13, pita:14, rice:15
} as const;
export type IngredientKey=keyof typeof ingredientCells;
export function IngredientCutout({ingredient}:{ingredient:IngredientKey}) {
 const cell=ingredientCells[ingredient];
 return <span className="ingredient-cutout" aria-hidden="true" style={{backgroundPosition:`${(cell%4)*100/3}% ${Math.floor(cell/4)*100/3}%`}}/>;
}
