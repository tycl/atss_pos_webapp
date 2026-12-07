-- Explicit on/off switch for the receipt printer, independent of whether a
-- bridge URL is configured, so an owner can disable it temporarily without
-- losing the saved URL. Defaults true: today a configured URL already
-- implies printing happens, so this preserves existing outlets' behavior.

alter table public.settings
  add column receipt_printer_enabled boolean not null default true;
