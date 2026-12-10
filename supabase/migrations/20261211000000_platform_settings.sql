-- Platform-wide support contact (phone/WhatsApp), shown on every staff login
-- screen so a shop owner knows who to call to renew. A single global row,
-- not merchant/outlet-scoped — the first globally-readable table in this
-- schema. Writable only by the platform admin.
create table public.platform_settings (
  id text primary key default 'global' check (id = 'global'),
  support_phone text,
  support_whatsapp text,
  updated_at timestamptz not null default now()
);

insert into public.platform_settings (id) values ('global')
  on conflict (id) do nothing;

alter table public.platform_settings enable row level security;

grant select, update on public.platform_settings to authenticated;

create policy "any signed-in device can view platform settings"
  on public.platform_settings for select
  using (auth.uid() is not null);

create policy "platform admins can update platform settings"
  on public.platform_settings for update
  using (public.is_platform_admin())
  with check (public.is_platform_admin());
