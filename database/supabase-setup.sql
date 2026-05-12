-- Campus Copilot — run this in Supabase → SQL Editor → New query → Paste → Run
-- What this does: creates tables Row Level Security (RLS) so each user only sees their own rows.

-- 1) Profiles (extends Supabase Auth users with display fields)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Auto-create profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) Chat history (stores JSON messages per feature)
create table if not exists public.chat_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  feature text not null,
  title text,
  messages jsonb not null default '[]'::jsonb,
  user_input text,
  ai_response text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Safe upgrades for already existing projects
alter table public.chat_history add column if not exists user_input text;
alter table public.chat_history add column if not exists ai_response text;
alter table public.chat_history add column if not exists metadata jsonb not null default '{}'::jsonb;

create index if not exists chat_history_user_id_idx on public.chat_history (user_id);

alter table public.chat_history enable row level security;

create policy "chat_history_select_own"
  on public.chat_history for select
  using (auth.uid() = user_id);

create policy "chat_history_insert_own"
  on public.chat_history for insert
  with check (auth.uid() = user_id);

create policy "chat_history_update_own"
  on public.chat_history for update
  using (auth.uid() = user_id);

create policy "chat_history_delete_own"
  on public.chat_history for delete
  using (auth.uid() = user_id);

-- 3) Uploaded files metadata (binary lives in Storage; this table is the index)
create table if not exists public.uploaded_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  file_name text not null,
  mime_type text,
  storage_path text not null,
  feature text,
  bytes bigint,
  created_at timestamptz default now()
);

create index if not exists uploaded_files_user_id_idx on public.uploaded_files (user_id);

alter table public.uploaded_files enable row level security;

create policy "uploaded_files_select_own"
  on public.uploaded_files for select
  using (auth.uid() = user_id);

create policy "uploaded_files_insert_own"
  on public.uploaded_files for insert
  with check (auth.uid() = user_id);

create policy "uploaded_files_delete_own"
  on public.uploaded_files for delete
  using (auth.uid() = user_id);

-- Storage bucket (private uploads)
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', false)
on conflict (id) do nothing;

-- Storage policies: users can manage objects only under folder named with their user id
create policy "uploads_select_own"
  on storage.objects for select
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "uploads_insert_own"
  on storage.objects for insert
  with check (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "uploads_update_own"
  on storage.objects for update
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "uploads_delete_own"
  on storage.objects for delete
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);
