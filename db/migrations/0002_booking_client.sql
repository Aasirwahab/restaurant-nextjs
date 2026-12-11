-- Hashed visitor address on booking requests, so one visitor cannot hold many tables.
alter table bookings add column if not exists client_hash text;
create index if not exists bookings_client_hash_idx on bookings(client_hash, created_at);
