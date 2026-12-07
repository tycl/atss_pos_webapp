-- Same on/off switch as receipt_printer_enabled, for the kitchen printer.

alter table public.settings
  add column kitchen_printer_enabled boolean not null default true;
