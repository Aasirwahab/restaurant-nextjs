export const site = {
  name: 'The Wok', description: 'Chinese kitchen by the sea. Hand-folded dim sum, fierce wok fire, slow roasts, and cocktails worth staying for.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
};
export const categories = ['All dishes', 'Dim sum', 'From the wok', 'Roast', 'Noodles & rice', 'Something sweet'];
export const dishes = [
  { id: 'wontons', name: 'Red oil wontons', category: 'Dim sum', price: 475, description: 'Silky folds, Sichuan chilli oil, black vinegar, and a little fire.', image: '/images/dishes/red-oil-wontons.webp', tag: 'A little heat' },
  { id: 'prawns', name: 'Kung pao prawns', category: 'From the wok', price: 895, description: 'Tiger prawns tossed at full flame with dried chillies, cashews, and numbing Sichuan pepper.', image: '/images/dishes/kung-pao-prawns.webp', tag: 'From the wok' },
  { id: 'bao', name: 'Truffle xiao long bao', category: 'Dim sum', price: 595, description: 'Delicate soup dumplings, black truffle, and ginger vinegar. Folded by hand, steamed to order.', image: '/images/dishes/truffle-bao.webp', tag: 'Folded by hand' },
  { id: 'duck', name: 'Cantonese roast duck', category: 'Roast', price: 1295, description: 'Mahogany skin, tender slow-roasted duck, plum sauce, cucumber, and spring onion.', image: '/images/dishes/cantonese-roast-duck.webp', tag: 'Low & slow' },
  { id: 'rice', name: 'XO prawn fried rice', category: 'Noodles & rice', price: 645, description: 'Smoky jasmine rice, prawns, golden egg, spring onion, and our house XO sauce.', image: '/images/dishes/xo-prawn-rice.webp', tag: 'Comfort, elevated' },
  { id: 'mango', name: 'Mango pomelo sago', category: 'Something sweet', price: 345, description: 'Mango cream, sago pearls, fresh pomelo, and mint. A bright finish.', image: 'photo-1488477181946-6428a0291777', tag: 'One last spoon' },
  { id: 'greens', name: 'Garlic baby pak choi', category: 'From the wok', price: 395, description: 'Wok-charred baby pak choi, golden garlic, dried chilli, and a whisper of sesame.', image: 'photo-1540420773420-3366772f4999', tag: 'Fresh from the wok' },
  { id: 'dandan', name: 'Dan dan noodles', category: 'Noodles & rice', price: 545, description: 'Noodles in chilli-sesame sauce, crispy minced chicken, peanuts, and spring onion.', image: 'photo-1569718212165-3a8278d5f624', tag: 'A little Sichuan soul' },
];
export const photo = (id: string) => id.startsWith('/') ? id : `https://images.unsplash.com/${id === 'photo-1513558161293-cdaf765edfd7' ? 'photo-1470337458703-46ad1756a187' : id}?auto=format&fit=crop&w=1200&q=80`;
export const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;
export const cocktails = [
  { name: 'Lychee after dark', note: 'Lychee · vodka · jasmine', image: 'photo-1513558161293-cdaf765edfd7' },
  { name: 'Sichuan sunset', note: 'Tequila · pink grapefruit · pepper', image: 'photo-1470337458703-46ad1756a187' },
  { name: 'The coastal negroni', note: 'Gin · bitter orange · sea salt', image: 'photo-1513558161293-cdaf765edfd7' },
];
