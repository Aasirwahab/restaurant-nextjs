import type { IngredientKey } from '@/components/ingredient-cutout';
export type FocusIngredient={key:IngredientKey;label:string;note:string};
type FocusProfile={lead:string;accent:string;flavour:string;levels:number[];ingredients:FocusIngredient[]};
export const focusProfiles:Record<string,FocusProfile>={
  wontons: {
    lead: 'Cheese',
    accent: 'Sambousek',
    flavour: 'Salty, crisp, creamy',
    levels: [
      0,
      3,
      1,
      3,
      0
    ],
    ingredients: [
      {
        key: 'cheese',
        label: 'White cheese',
        note: 'Salty filling'
      },
      {
        key: 'mint',
        label: 'Mint',
        note: 'Cool finish'
      },
      {
        key: 'garlic',
        label: 'Garlic',
        note: 'Fresh cloves'
      }
    ]
  },
  prawns: {
    lead: 'Bezar',
    accent: 'Prawns',
    flavour: 'Smoky, bright, spicy',
    levels: [
      3,
      5,
      2,
      4,
      5
    ],
    ingredients: [
      {
        key: 'prawns',
        label: 'Prawns',
        note: 'Shell on'
      },
      {
        key: 'spice',
        label: 'Spices',
        note: 'Warm aromatics'
      },
      {
        key: 'lime',
        label: 'Lime',
        note: 'Fresh squeeze'
      },
      {
        key: 'garlic',
        label: 'Garlic',
        note: 'Fresh cloves'
      },
      {
        key: 'chilli',
        label: 'Red chilli',
        note: 'Fresh heat'
      }
    ]
  },
  bao: {
    lead: 'Chicken',
    accent: 'Machboos',
    flavour: 'Fragrant, savoury, citrusy',
    levels: [
      2,
      5,
      1,
      3,
      2
    ],
    ingredients: [
      {
        key: 'loomi',
        label: 'Black lime',
        note: 'Dried whole'
      },
      {
        key: 'rice',
        label: 'Basmati',
        note: 'Long grains'
      },
      {
        key: 'onion',
        label: 'Onion',
        note: 'Golden strands'
      },
      {
        key: 'spice',
        label: 'Spices',
        note: 'Warm aromatics'
      }
    ]
  },
  duck: {
    lead: 'Lamb',
    accent: 'Ouzi',
    flavour: 'Rich, tender, nutty',
    levels: [
      1,
      5,
      2,
      1,
      2
    ],
    ingredients: [
      {
        key: 'almonds',
        label: 'Almonds',
        note: 'Toasted crunch'
      },
      {
        key: 'rice',
        label: 'Basmati',
        note: 'Long grains'
      },
      {
        key: 'garlic',
        label: 'Garlic',
        note: 'Fresh cloves'
      },
      {
        key: 'spice',
        label: 'Spices',
        note: 'Warm aromatics'
      }
    ]
  },
  rice: {
    lead: 'Fish',
    accent: 'Sayadieh',
    flavour: 'Sweet onion, lemon, smoke',
    levels: [
      1,
      5,
      3,
      3,
      4
    ],
    ingredients: [
      {
        key: 'onion',
        label: 'Onion',
        note: 'Golden strands'
      },
      {
        key: 'rice',
        label: 'Basmati',
        note: 'Long grains'
      },
      {
        key: 'lemon',
        label: 'Lemon',
        note: 'Bright acidity'
      },
      {
        key: 'garlic',
        label: 'Garlic',
        note: 'Fresh cloves'
      }
    ]
  },
  mango: {
    lead: 'Date',
    accent: 'Luqaimat',
    flavour: 'Crisp, sweet, warm',
    levels: [
      0,
      1,
      5,
      0,
      0
    ],
    ingredients: [
      {
        key: 'dates',
        label: 'Dates',
        note: 'Rich syrup'
      },
      {
        key: 'sesame',
        label: 'Sesame',
        note: 'Toasted seeds'
      },
      {
        key: 'spice',
        label: 'Spices',
        note: 'Warm aromatics'
      }
    ]
  },
  greens: {
    lead: 'Mint',
    accent: 'Fattoush',
    flavour: 'Cool, tangy, crisp',
    levels: [
      0,
      2,
      1,
      5,
      0
    ],
    ingredients: [
      {
        key: 'mint',
        label: 'Mint',
        note: 'Cool finish'
      },
      {
        key: 'pita',
        label: 'Pita',
        note: 'Flatbread'
      },
      {
        key: 'lemon',
        label: 'Lemon',
        note: 'Bright acidity'
      },
      {
        key: 'garlic',
        label: 'Garlic',
        note: 'Fresh cloves'
      }
    ]
  },
  dandan: {
    lead: 'Chicken',
    accent: 'Shawarma',
    flavour: 'Garlicky, juicy, tangy',
    levels: [
      2,
      5,
      1,
      3,
      3
    ],
    ingredients: [
      {
        key: 'pita',
        label: 'Pita',
        note: 'Flatbread'
      },
      {
        key: 'garlic',
        label: 'Garlic',
        note: 'Fresh cloves'
      },
      {
        key: 'lemon',
        label: 'Lemon',
        note: 'Bright acidity'
      },
      {
        key: 'spice',
        label: 'Spices',
        note: 'Warm aromatics'
      }
    ]
  }
};
