-- Tridifactory: schema del database Supabase
-- Eseguire tutto il file nel SQL Editor di Supabase (Dashboard → SQL Editor → New query).

-- 1) Tabelle -----------------------------------------------------------------

create table if not exists public.managers (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  youtube_id text not null check (char_length(youtube_id) = 11),
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '' check (char_length(description) <= 500),
  category text not null check (category in ('vr', '3d', 'tour', 'olo')),
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.images (
  id uuid primary key default gen_random_uuid(),
  url text not null check (url ~* '^https://'),
  alt text not null check (char_length(alt) between 1 and 200),
  caption text not null default '' check (char_length(caption) <= 300),
  position int not null default 0,
  created_at timestamptz not null default now()
);

-- 2) Sicurezza (Row Level Security) -------------------------------------------

alter table public.managers enable row level security;
alter table public.videos   enable row level security;
alter table public.images   enable row level security;

-- Funzione di controllo: l'utente loggato è un gestore?
create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.managers m where m.user_id = auth.uid());
$$;

-- Lettura pubblica dei contenuti (il sito è visibile a tutti)
create policy "videos: lettura pubblica" on public.videos
  for select using (true);
create policy "images: lettura pubblica" on public.images
  for select using (true);

-- Scrittura solo per i gestori
create policy "videos: inserimento gestori" on public.videos
  for insert to authenticated with check (public.is_manager());
create policy "videos: modifica gestori" on public.videos
  for update to authenticated using (public.is_manager()) with check (public.is_manager());
create policy "videos: eliminazione gestori" on public.videos
  for delete to authenticated using (public.is_manager());

create policy "images: inserimento gestori" on public.images
  for insert to authenticated with check (public.is_manager());
create policy "images: modifica gestori" on public.images
  for update to authenticated using (public.is_manager()) with check (public.is_manager());
create policy "images: eliminazione gestori" on public.images
  for delete to authenticated using (public.is_manager());

-- Ogni gestore può leggere solo la propria riga nella tabella managers
create policy "managers: lettura propria" on public.managers
  for select to authenticated using (user_id = auth.uid());

-- Nessuno può modificare managers dal sito: si gestisce solo dal Dashboard o dal SQL Editor.

-- 3) Dati di esempio (i due video già presenti nel sito) -----------------------

insert into public.videos (youtube_id, title, description, category, position) values
  ('r9MYdC4ASYQ', 'Salinelle di Paternò (CT) VR', 'Tour in realtà virtuale delle Saline di Paternò.', 'vr', 1),
  ('0e5WMGVEt8o', 'Mongolfiera VR', 'Esperienza immersiva a bordo di una mongolfiera pilotabile, sopra il Grand Canyon.', 'tour', 2)
on conflict do nothing;
