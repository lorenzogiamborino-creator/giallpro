-- giallpro · esquema mínimo para Supabase
-- Ejecuta esto en Supabase → SQL Editor → New query → Run.

create table if not exists public.giallpro_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

comment on table public.giallpro_state is 'Estado de giallpro por usuario: chats, artefactos, rutinas, radar y conectores.';

alter table public.giallpro_state enable row level security;

drop policy if exists "giallpro read own" on public.giallpro_state;
drop policy if exists "giallpro insert own" on public.giallpro_state;
drop policy if exists "giallpro update own" on public.giallpro_state;
drop policy if exists "giallpro delete own" on public.giallpro_state;

create policy "giallpro read own"
  on public.giallpro_state for select
  to authenticated
  using (auth.uid() = user_id);

create policy "giallpro insert own"
  on public.giallpro_state for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "giallpro update own"
  on public.giallpro_state for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "giallpro delete own"
  on public.giallpro_state for delete
  to authenticated
  using (auth.uid() = user_id);

revoke all on public.giallpro_state from anon;
grant select, insert, update, delete on public.giallpro_state to authenticated;
