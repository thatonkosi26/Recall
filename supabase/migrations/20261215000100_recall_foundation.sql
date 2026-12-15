create extension if not exists pgcrypto with schema extensions;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.people (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 1 and 120),
  relationship text not null default '' check (char_length(relationship) <= 80),
  description text not null default '' check (char_length(description) <= 1000),
  profile_image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint people_id_user_unique unique (id, user_id),
  constraint people_profile_image_owner_path check (profile_image_path is null or profile_image_path like user_id::text || '/%')
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  person_id uuid not null,
  summary text not null check (char_length(trim(summary)) between 1 and 5000),
  conversation_date timestamptz not null default now(),
  location_name text check (location_name is null or char_length(location_name) <= 160),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint conversations_person_owner_fk foreign key (person_id, user_id) references public.people(id, user_id) on delete cascade
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  person_id uuid,
  title text not null check (char_length(trim(title)) between 1 and 160),
  description text not null default '' check (char_length(description) <= 1000),
  kind text not null default 'other' check (kind in ('family', 'health', 'birthday', 'other')),
  reminder_date date not null,
  reminder_time time,
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reminders_person_owner_fk foreign key (person_id, user_id) references public.people(id, user_id) on delete cascade
);

create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  person_id uuid not null,
  consent_type text not null check (consent_type in ('enrollment', 'profile_image', 'conversation_storage', 'identification')),
  consent_status text not null check (consent_status in ('granted', 'denied', 'withdrawn')),
  recorded_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  notes text check (notes is null or char_length(notes) <= 1000),
  constraint consent_person_owner_fk foreign key (person_id, user_id) references public.people(id, user_id) on delete cascade,
  constraint consent_withdrawn_at_check check ((consent_status = 'withdrawn') = (withdrawn_at is not null))
);

create index people_user_name_idx on public.people(user_id, full_name);
create index conversations_user_date_idx on public.conversations(user_id, conversation_date desc);
create index conversations_person_date_idx on public.conversations(person_id, conversation_date desc);
create index reminders_user_date_idx on public.reminders(user_id, reminder_date, reminder_time);
create index reminders_person_idx on public.reminders(person_id) where person_id is not null;
create index consent_person_recorded_idx on public.consent_records(person_id, recorded_at desc);

create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger people_updated_at before update on public.people for each row execute function public.set_updated_at();
create trigger conversations_updated_at before update on public.conversations for each row execute function public.set_updated_at();
create trigger reminders_updated_at before update on public.reminders for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.people enable row level security;
alter table public.conversations enable row level security;
alter table public.reminders enable row level security;
alter table public.consent_records enable row level security;

create policy "Users read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users insert own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Users manage own people" on public.people for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own conversations" on public.conversations for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own reminders" on public.reminders for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own consent records" on public.consent_records for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.people, public.conversations, public.reminders, public.consent_records to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('person-profile-images', 'person-profile-images', false, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 8388608, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create policy "Owners read profile images" on storage.objects for select to authenticated using (bucket_id = 'person-profile-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Owners upload profile images" on storage.objects for insert to authenticated with check (bucket_id = 'person-profile-images' and (storage.foldername(name))[1] = (select auth.uid())::text and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp'));
create policy "Owners update profile images" on storage.objects for update to authenticated using (bucket_id = 'person-profile-images' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'person-profile-images' and (storage.foldername(name))[1] = (select auth.uid())::text and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp'));
create policy "Owners delete profile images" on storage.objects for delete to authenticated using (bucket_id = 'person-profile-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
