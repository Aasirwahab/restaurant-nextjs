// Preserve existing order references and admin edits on databases seeded before Loomi.
const categories: Record<string, string> = {
  "Dim sum": "House plates",
  "From the wok": "Grill & greens",
  "Roast": "Slow roast",
  "Noodles & rice": "Rice & wraps"
};
const dishes: Record<string, {original:string; name:string; description:string; image:string; tag:string}> = {
  wontons: {
    original: 'Red oil wontons',
    name: 'Cheese Sambousek',
    description: 'Crisp pastry filled with white cheese and mint, served with cool garlic yogurt.',
    image: '/images/dishes/sambousek.webp',
    tag: 'Hand-folded'
  },
  prawns: {
    original: 'Kung pao prawns',
    name: 'Bezar Prawns',
    description: 'Jumbo prawns grilled over charcoal with Emirati bezar, fresh lime and coriander.',
    image: '/images/dishes/prawns.webp',
    tag: 'Over charcoal'
  },
  bao: {
    original: 'Truffle xiao long bao',
    name: 'Chicken Machboos',
    description: 'Roast chicken on spiced basmati rice with black lime and crisp fried onions.',
    image: '/images/dishes/machboos.webp',
    tag: 'With black lime'
  },
  duck: {
    original: 'Cantonese roast duck',
    name: 'Lamb Ouzi',
    description: 'Slow-roasted lamb shank over fragrant rice with sweet peas and toasted almonds.',
    image: '/images/dishes/ouzi.webp',
    tag: 'Low & slow'
  },
  rice: {
    original: 'XO prawn fried rice',
    name: 'Fish Sayadieh',
    description: 'Grilled sea bream with lemon, herbs and rice browned with caramelised onions.',
    image: '/images/dishes/sayadieh.webp',
    tag: 'From the sea'
  },
  mango: {
    original: 'Mango pomelo sago',
    name: 'Date Luqaimat',
    description: 'Golden dumplings drizzled with date syrup and sprinkled with toasted sesame.',
    image: '/images/dishes/luqaimat.webp',
    tag: 'Sweet finish'
  },
  greens: {
    original: 'Garlic baby pak choi',
    name: 'Mint Fattoush',
    description: 'Cucumber, tomatoes and radishes tossed with mint, sumac and shards of toasted pita.',
    image: '/images/dishes/fattoush.webp',
    tag: 'Garden fresh'
  },
  dandan: {
    original: 'Dan dan noodles',
    name: 'Chicken Shawarma',
    description: 'Spiced chicken wrapped in warm pita with crunchy pickles and garlic sauce.',
    image: '/images/dishes/shawarma.webp',
    tag: 'Off the spit'
  }
};

export function categoryName(name: string) {
  return categories[name] ?? name;
}

export function brandedDish<T extends {id:string; name:string; category:string}>(dish:T): T {
  const replacement = dishes[dish.id];
  const category = categoryName(dish.category);
  if (replacement?.original !== dish.name) return {...dish, category};
  const {name, description, image, tag} = replacement;
  return {...dish, category, name, description, image, tag};
}
