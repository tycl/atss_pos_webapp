-- Lets an owner turn dine-in (table service) off for takeaway-only shops.
-- Takeaway itself has no toggle — always available. Defaults true so
-- existing outlets already using tables see no change until an owner
-- explicitly turns this off. Turning it off never deletes table rows.

alter table public.settings
  add column dine_in_enabled boolean not null default true;
