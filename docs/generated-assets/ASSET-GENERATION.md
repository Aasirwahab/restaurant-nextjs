# Dish-detail photography

Created with the built-in image-generation tool for this implementation, then encoded as WebP with Sharp. These are generated concept images, not photographs of the restaurant's actual dishes. Original PNGs remain alongside this file; the initial ingredient-atlas draft is preserved for reference. No original restaurant/reference files were replaced.

## Production assets

| Path from repository root | Purpose |
| --- | --- |
| `public/images/dishes/red-oil-wontons.webp` | Red oil wonton plate in the orbit, menu, and expanded view |
| `public/images/dishes/truffle-bao.webp` | Truffle soup dumpling steamer in the orbit, menu, and expanded view |
| `public/images/ingredients/ingredient-atlas-clean.webp` | Sixteen transparent ingredient cutouts, selected through CSS sprite windows |

The atlas is fetched only when its ingredient components are displayed. Main dish images use Next.js responsive image optimization. No generated image is referenced outside the repository.

## Final prompt set

### Ingredient atlas generation

Use case: product-mockup. Asset type: a single photographic ingredient sprite atlas for a premium Chinese restaurant website. Create ONE square PNG atlas arranged in a precise 4 by 4 equal-cell grid, genuinely transparent background. Each cell contains one isolated top-down ingredient cutout centered inside its own cell with generous clear padding and NO overlap with neighboring cells. All ingredients have consistent warm daylight from top left, editorial food photography, crisp realistic texture, slight natural short shadow, no plates, no bowls, no containers, no labels, no text, no grid lines. In row-major order exactly: row 1: two fresh red chillies with green stems; one ivory garlic bulb with two peeled cloves; small pile of roasted peanuts; small mound of white sesame seeds. Row 2: two fresh scallions with white roots and green leaves; irregular fresh ginger root with two slices; three roasted cashews; scattered Sichuan peppercorns. Row 3: black truffle whole and a thin slice; crisp baby bok choy leaves; peeled fresh mango cheek with a few mango cubes; pink pomelo segments. Row 4: fresh mint sprig; peeled raw tiger prawns; a nest of plain cooked wheat noodles; a small mound of dry jasmine rice grains. Photorealistic food photography, top-down 90 degree flat lay, not illustration. Exactly 16 cells, 4 columns and 4 rows, no extraneous objects. These will be displayed individually via CSS sprite windows.

### Ingredient atlas final extraction edit

Background extraction only. This is a 4x4 ingredient atlas for a website. Preserve every one of the 16 ingredients, their exact positions, scale, colors, and the precise 4x4 cell layout. REMOVE ALL of the white and grey CHECKERBOARD that is currently visible behind and between the ingredients. Also remove ALL white haze and pale square backgrounds around them. Everything except the actual food must become FULLY TRANSPARENT pixels (alpha 0). Do not paint or simulate a checkerboard. The output must be a genuine clean alpha PNG of the same isolated food objects. Preserve the natural edges and food detail, no outlines, no rectangles, no labels, no added ingredients. The sheet must be transparent right up to the edge of each ingredient. No background of any kind.

### Red oil wontons

A single isolated dish cutout for a premium Chinese restaurant website. Camera exactly 90-degree straight down, true top-down flat lay. Shallow round handmade off-white speckled ceramic bowl with thin dark brown rim, filled with EIGHT silky pork wontons in glossy rich red Sichuan chilli oil and black vinegar, crushed roasted peanuts, white sesame seeds, and finely chopped spring onion. Wontons clearly folded square golden wrappers, appetizing authentic Sichuan red oil wontons, NOT round dumplings, NOT soup buns, NOT fried meatballs. Plate centered, fills 88% of square image, sharp high-end editorial food photography, consistent warm soft daylight from top-left, short soft shadow beneath bowl. Genuinely transparent alpha background, NO tablecloth, NO background scene, NO text, NO checkerboard pattern painted into image, NO additional loose props, no cutlery, no hands. Only the round bowl and its food.

### Truffle bao

A single isolated dish cutout for a premium Chinese restaurant website. Camera exactly 90-degree straight down, true top-down flat lay. A ROUND bamboo steamer seen straight down, lid off, lined with a pale cabbage leaf, with SIX beautifully pleated xiao long bao soup dumplings, each delicately topped with a small shaving of black truffle. Authentic Chinese soup buns with closed tiny pleated tops, no sauce around steamer. Steamer centered, fills 88% of square image, sharp high-end editorial food photography, warm soft daylight from top-left, short soft shadow underneath. Genuinely transparent alpha background, NO background scene, NO tablecloth, NO text, NO checkerboard pattern painted into image, NO loose props, NO cutlery, no hands. Only the round bamboo steamer and dumplings.

## Review notes

## Additional top-down dishes

Generated with the built-in image tool and encoded with Sharp, retaining transparent backgrounds:

- `docs/generated-assets/kung-pao-prawns.png` → `public/images/dishes/kung-pao-prawns.webp`
- `docs/generated-assets/xo-prawn-rice.png` → `public/images/dishes/xo-prawn-rice.webp`

Prawn prompt: A single photorealistic premium Chinese restaurant dish cutout, camera exactly 90 degrees straight down. Round shallow handmade off-white speckled ceramic bowl with a thin dark brown rim, filled with authentic kung pao tiger prawns: glossy orange-red curled prawns, dark sauce, dried red chillies, roasted cashews, sliced spring onion and Sichuan peppercorns. Whole bowl round, centered, fills 90% of square image. Soft warm daylight from top-left, subtle short shadow. Transparent alpha background, no table, cloth, hands, text, chopsticks, loose ingredients outside bowl, or painted checkerboard. Only the bowl and food.

Rice prompt: A single photorealistic premium Chinese restaurant dish cutout, true top-down flat lay. Round off-white ceramic bowl with a thin brown rim, filled with XO prawn fried rice: smoky golden jasmine rice grains, orange-pink prawns, golden egg, green spring onion, dark XO sauce mixed through. Bowl centered, fills 90% of image. Warm daylight from top-left, subtle short shadow, transparent alpha background. No square plate, table, cloth, hands, text, chopsticks, props, or painted checkerboard.

## Interaction updates

### Bar fidelity pass

`docs/generated-assets/bar-editorial-atlas.png` is a generated 4-column × 2-row photographic sheet, encoded as `public/images/bar/editorial-atlas.webp`. CSS sprite windows show eight distinct scenes. Night cards crop those portrait windows without stretching. Generation prompt: eight independent equal 3:4 portrait photographs, 4 by 2 edge-to-edge grid, no gutters, borders, text, numbers, logos, or watermarks. Premium Chinese seaside cocktail bar, warm cinematic editorial nightlife. Row one: red margarita with dried orange and rosemary on burgundy bar; woman with orange-red cocktail in neon red/purple bar; white linen blouse and pearls clinking amber short cocktails; patterned burgundy top and gold jewelry with an old fashioned. Row two: black sunglasses and orange cocktail; orange spritz toast under ceiling ring lights; pale gold coupe and bracelets; red sunglasses and green lime cocktail. Realistic hands and distinct people. These are generated approximations, not the original photographed people.

`docs/generated-assets/cantonese-roast-duck.png` → `public/images/dishes/cantonese-roast-duck.webp`. Prompt: isolated premium Cantonese roast duck, exactly 90-degree top-down. Round off-white speckled stoneware with thin brown rim; glossy mahogany crispy skin sliced in an arc, visible tender meat, bowl of plum sauce, cucumber and spring onion batons. Not meatballs or chicken wings. Plate centered at 90% of square, warm top-left daylight, short shadow, genuine transparent alpha, no cloth, props, hands, text, or painted checkerboard.

`public/videos/fire-reference.webm` and `steam-reference.webm` are silent, 1.8-second VP9 loops derived from a stable portion of the user-supplied local design video at approximately 56.8–57.16 seconds, played at 0.2× during recording. The respective crop rectangles are `(70,320,265,95)` and `(390,320,265,95)` in the original 720×1280 video. The narrow crop excludes the surrounding social mockup and site controls, before the reference scrolls away. Encoded canvas size is 640×230, 24 fps, 900 kbps; source detail remains low resolution. Corresponding frame posters are in `public/images/bar/`. Originals remain untouched. These are reference-derived preview clips, not standalone full-resolution kitchen masters.

All eight hero dishes have separate background and painted-ring palettes. Visible dishes rotate slowly; reduced motion disables rotation and uses an immediate table transfer. The add action animates the selected image into the shared table, which displays only actual selections with quantity badges. Ingredient labels use a spaced desktop arc and a mobile grid. The craving navigation uses existing menu categories and prices; additional categories and real kitchen footage remain content dependencies.

Generated images are visual approximations of the supplied video. The bao generation varies from the requested dumpling count; no serving-count claim is displayed in the implementation. Flavour-meter values and ingredient profiles in `src/content/dish-focus.ts` are draft concept content and need kitchen approval before launch. They do not establish allergen safety or exact recipes.
