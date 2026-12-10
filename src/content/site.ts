export const site = {
  name: 'The Wok', description: 'Chinese kitchen by the sea. Hand-folded dim sum, fierce wok fire, slow roasts, and cocktails worth staying for.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
};
export const categories = ['All dishes', 'Dim sum', 'From the wok', 'Roast', 'Noodles & rice', 'Something sweet'];
export const dishes = [
  { id: 'wontons', name: 'Red oil wontons', category: 'Dim sum', price: 475, description: 'Silky folds, Sichuan chilli oil, black vinegar, and a little fire.', image: 'photo-1563245372-f21724e3856d', tag: 'A little heat' },
  { id: 'prawns', name: 'Kung pao prawns', category: 'From the wok', price: 895, description: 'Tiger prawns tossed at full flame with dried chillies, cashews, and numbing Sichuan pepper.', image: 'photo-1625944525533-473f1a3d54e7', tag: 'From the wok' },
  { id: 'bao', name: 'Truffle xiao long bao', category: 'Dim sum', price: 595, description: 'Delicate soup dumplings, black truffle, and ginger vinegar. Folded by hand, steamed to order.', image: 'photo-1541696432-82c6da8ce7bf', tag: 'Folded by hand' },
  { id: 'duck', name: 'Cantonese roast duck', category: 'Roast', price: 1295, description: 'Mahogany skin, tender slow-roasted duck, plum sauce, cucumber, and spring onion.', image: 'photo-1529042410759-befb1204b468', tag: 'Low & slow' },
  { id: 'rice', name: 'XO prawn fried rice', category: 'Noodles & rice', price: 645, description: 'Smoky jasmine rice, prawns, golden egg, spring onion, and our house XO sauce.', image: 'photo-1603133872878-684f208fb84b', tag: 'Comfort, elevated' },
  { id: 'mango', name: 'Mango pomelo sago', category: 'Something sweet', price: 345, description: 'Mango cream, sago pearls, fresh pomelo, and mint. A bright finish.', image: 'photo-1488477181946-6428a0291777', tag: 'One last spoon' },
];
export const photo = (id: string) => `https://images.unsplash.com/${id === 'photo-1513558161293-cdaf765edfd7' ? 'photo-1470337458703-46ad1756a187' : id}?auto=format&fit=crop&w=1200&q=80`;
export const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;
export const cocktails = [
  { name: 'Lychee after dark', note: 'Lychee · vodka · jasmine', image: 'photo-1513558161293-cdaf765edfd7' },
  { name: 'Sichuan sunset', note: 'Tequila · pink grapefruit · pepper', image: 'photo-1470337458703-46ad1756a187' },
  { name: 'The coastal negroni', note: 'Gin · bitter orange · sea salt', image: 'photo-1513558161293-cdaf765edfd7' },
];
