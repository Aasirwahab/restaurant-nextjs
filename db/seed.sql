-- Demo data only. Prices, hours and zones are sample values, not a real restaurant's.

insert into categories (slug, name, sort_order) values
  ('dim-sum',         'Dim sum',         1),
  ('from-the-wok',    'From the wok',    2),
  ('roast',           'Roast',           3),
  ('noodles-rice',    'Noodles & rice',  4),
  ('something-sweet', 'Something sweet', 5);

insert into menu_items (id, category_id, name, description, price_fils, image, tag, sort_order)
select v.id, c.id, v.name, v.description, v.price_fils, v.image, v.tag, v.sort_order
from (values
  ('wontons', 'dim-sum',         'Red oil wontons',        'Silky folds, Sichuan chilli oil, black vinegar, and a little fire.', 3800, '/images/dishes/red-oil-wontons.webp', 'A little heat', 1),
  ('prawns',  'from-the-wok',    'Kung pao prawns',        'Tiger prawns tossed at full flame with dried chillies, cashews, and numbing Sichuan pepper.', 7200, '/images/dishes/kung-pao-prawns.webp', 'From the wok', 2),
  ('bao',     'dim-sum',         'Truffle xiao long bao',  'Delicate soup dumplings, black truffle, and ginger vinegar. Folded by hand, steamed to order.', 4800, '/images/dishes/truffle-bao.webp', 'Folded by hand', 3),
  ('duck',    'roast',           'Cantonese roast duck',   'Mahogany skin, tender slow-roasted duck, plum sauce, cucumber, and spring onion.', 9800, '/images/dishes/cantonese-roast-duck.webp', 'Low & slow', 4),
  ('rice',    'noodles-rice',    'XO prawn fried rice',    'Smoky jasmine rice, prawns, golden egg, spring onion, and our house XO sauce.', 5200, '/images/dishes/xo-prawn-rice.webp', 'Comfort, elevated', 5),
  ('mango',   'something-sweet', 'Mango pomelo sago',      'Mango cream, sago pearls, fresh pomelo, and mint. A bright finish.', 2800, 'photo-1488477181946-6428a0291777', 'One last spoon', 6),
  ('greens',  'from-the-wok',    'Garlic baby pak choi',   'Wok-charred baby pak choi, golden garlic, dried chilli, and a whisper of sesame.', 3200, 'photo-1540420773420-3366772f4999', 'Fresh from the wok', 7),
  ('dandan',  'noodles-rice',    'Dan dan noodles',        'Noodles in chilli-sesame sauce, crispy minced chicken, peanuts, and spring onion.', 4400, 'photo-1569718212165-3a8278d5f624', 'A little Sichuan soul', 8)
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
