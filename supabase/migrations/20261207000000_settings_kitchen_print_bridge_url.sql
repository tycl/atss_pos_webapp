-- Second printer: kitchen/order tickets, independent from print_bridge_url
-- (which is now documented as the receipt printer's bridge URL). Same
-- nullable-text, no-default pattern as print_bridge_url itself.

alter table public.settings
  add column kitchen_print_bridge_url text;
