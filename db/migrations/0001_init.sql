-- The Wok demo: core schema. Money is stored in fils (1 AED = 100 fils).
-- Times are stored as timestamptz; the restaurant runs on Asia/Dubai time.

create extension if not exists pgcrypto;

create table categories (
  id          serial primary key,
  slug        text not null unique,
  name        text not null unique,
  sort_order  int  not null default 0
);

create table menu_items (
  id           text primary key check (id ~ '^[a-z0-9-]+$'),
  category_id  int  not null references categories(id),
  name         text not null,
  description  text not null default '',
  price_fils   int  not null check (price_fils >= 0),
  image        text not null,
  tag          text not null default '',
  is_available boolean not null default true,
  sort_order   int  not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index menu_items_category_idx on menu_items(category_id);

create table dining_tables (
  id         serial primary key,
  label      text not null unique,
  area       text not null check (area in ('Terrace','Bar counter','Lounge','Sunset deck')),
  seats      int  not null check (seats between 1 and 20),
  qr_token   uuid not null unique default gen_random_uuid(),
  is_active  boolean not null default true
);

-- weekday: 0 = Sunday ... 6 = Saturday. closes may be after midnight (closes < opens).
create table opening_hours (
  weekday    smallint primary key check (weekday between 0 and 6),
  opens      time,
  closes     time,
  is_closed  boolean not null default false,
  check (is_closed or (opens is not null and closes is not null))
);

create table bookings (
  id            uuid primary key default gen_random_uuid(),
  reference     text not null unique,
  customer_name text not null check (length(customer_name) between 1 and 120),
  phone         text not null check (length(phone) between 5 and 30),
  email         text,
  party_size    int  not null check (party_size between 1 and 20),
  booking_at    timestamptz not null,
  area          text not null check (area in ('Terrace','Bar counter','Lounge','Sunset deck')),
  table_id      int  references dining_tables(id),
  status        text not null default 'pending'
                check (status in ('pending','confirmed','seated','completed','cancelled','no_show')),
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index bookings_booking_at_idx on bookings(booking_at);

create table delivery_zones (
  id              serial primary key,
  name            text not null unique,
  fee_fils        int  not null check (fee_fils >= 0),
  min_order_fils  int  not null default 0 check (min_order_fils >= 0),
  is_active       boolean not null default true
);

create table orders (
  id                uuid primary key default gen_random_uuid(),
  reference         text not null unique,
  type              text not null check (type in ('preorder','takeaway','delivery','dine_in')),
  status            text not null default 'pending'
                    check (status in ('pending','confirmed','preparing','ready','out_for_delivery','completed','cancelled')),
  payment_status    text not null default 'unpaid'
                    check (payment_status in ('unpaid','paid','failed','refunded','partially_refunded')),
  booking_id        uuid references bookings(id),
  table_id          int  references dining_tables(id),
  delivery_zone_id  int  references delivery_zones(id),
  customer_name     text,
  phone             text,
  email             text,
  delivery_address  text,
  scheduled_for     timestamptz,
  subtotal_fils     int not null check (subtotal_fils >= 0),
  delivery_fee_fils int not null default 0 check (delivery_fee_fils >= 0),
  vat_fils          int not null default 0 check (vat_fils >= 0),
  total_fils        int not null check (total_fils >= 0),
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (type <> 'preorder' or booking_id is not null),
  check (type <> 'dine_in'  or table_id is not null),
  check (type <> 'delivery' or (delivery_zone_id is not null and delivery_address is not null))
);
create index orders_status_idx on orders(status, created_at);

create table order_items (
  id              serial primary key,
  order_id        uuid not null references orders(id) on delete cascade,
  menu_item_id    text not null references menu_items(id),
  name            text not null,          -- snapshot at time of order
  unit_price_fils int  not null check (unit_price_fils >= 0),
  quantity        int  not null check (quantity between 1 and 99)
);
create index order_items_order_idx on order_items(order_id);

create table payments (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references orders(id),
  provider      text not null default 'stripe',
  provider_ref  text unique,
  amount_fils   int  not null,            -- negative for refunds
  status        text not null check (status in ('pending','succeeded','failed','refunded')),
  created_at    timestamptz not null default now()
);
create index payments_order_idx on payments(order_id);
