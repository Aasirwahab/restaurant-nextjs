-- Demo data only. Prices, hours and zones are sample values, not a real restaurant's.

insert into categories (slug, name, sort_order) values
  ('dim-sum',         'House plates',         1),
  ('from-the-wok',    'Grill & greens',    2),
  ('roast',           'Slow roast',           3),
  ('noodles-rice',    'Rice & wraps',  4),
  ('something-sweet', 'Something sweet', 5);

insert into menu_items (id, category_id, name, description, price_fils, image, tag, sort_order)
select v.id, c.id, v.name, v.description, v.price_fils, v.image, v.tag, v.sort_order
from (values
  ('wontons', 'dim-sum',         'Cheese Sambousek',        'Crisp pastry filled with white cheese and mint, served with cool garlic yogurt.', 3800, '/images/dishes/sambousek.webp', 'Hand-folded', 1),
  ('prawns',  'from-the-wok',    'Bezar Prawns',        'Jumbo prawns grilled over charcoal with Emirati bezar, fresh lime and coriander.', 7200, '/images/dishes/prawns.webp', 'Over charcoal', 2),
  ('bao',     'dim-sum',         'Chicken Machboos',  'Roast chicken on spiced basmati rice with black lime and crisp fried onions.', 4800, '/images/dishes/machboos.webp', 'With black lime', 3),
  ('duck',    'roast',           'Lamb Ouzi',   'Slow-roasted lamb shank over fragrant rice with sweet peas and toasted almonds.', 9800, '/images/dishes/ouzi.webp', 'Low & slow', 4),
  ('rice',    'noodles-rice',    'Fish Sayadieh',    'Grilled sea bream with lemon, herbs and rice browned with caramelised onions.', 5200, '/images/dishes/sayadieh.webp', 'From the sea', 5),
  ('mango',   'something-sweet', 'Date Luqaimat',      'Golden dumplings drizzled with date syrup and sprinkled with toasted sesame.', 2800, '/images/dishes/luqaimat.webp', 'Sweet finish', 6),
  ('greens',  'from-the-wok',    'Mint Fattoush',   'Cucumber, tomatoes and radishes tossed with mint, sumac and shards of toasted pita.', 3200, '/images/dishes/fattoush.webp', 'Garden fresh', 7),
  ('dandan',  'noodles-rice',    'Chicken Shawarma',        'Spiced chicken wrapped in warm pita with crunchy pickles and garlic sauce.', 4400, '/images/dishes/shawarma.webp', 'Off the spit', 8)
) as v(id, category_slug, name, description, price_fils, image, tag, sort_order)
join categories c on c.slug = v.category_slug;

insert into dining_tables (label, area, seats) values
  ('T1', 'Terrace', 2), ('T2', 'Terrace', 4), ('T3', 'Terrace', 4), ('T4', 'Terrace', 6),
  ('B1', 'Bar counter', 2), ('B2', 'Bar counter', 2),
  ('L1', 'Lounge', 4), ('L2', 'Lounge', 6),
  ('S1', 'Sunset deck', 2), ('S2', 'Sunset deck', 4), ('S3', 'Sunset deck', 8);

insert into opening_hours (weekday, opens, closes) values
  (0, '12:00', '23:00'), (1, '12:00', '23:00'), (2, '12:00', '23:00'), (3, '12:00', '23:00'),
  (4, '12:00', '00:30'), (5, '12:00', '00:30'), (6, '12:00', '23:00');

insert into delivery_zones (name, fee_fils, min_order_fils) values
  ('Dubai Marina',   1000, 6000),
  ('JBR',            1000, 6000),
  ('Palm Jumeirah',  1500, 8000),
  ('Downtown Dubai', 2000, 10000);
