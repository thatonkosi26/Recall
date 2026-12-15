create table public.face_references (
  person_id uuid primary key,
  user_id uuid not null default auth.uid(),
  embedding real[] not null,
  model_version text not null default 'human-faceres-v1',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint face_references_person_owner_fk foreign key (person_id, user_id)
    references public.people(id, user_id) on delete cascade,
  constraint face_references_embedding_size check (cardinality(embedding) between 64 and 4096),
  constraint face_references_model_version_length check (char_length(model_version) <= 80)
);

create trigger face_references_updated_at before update on public.face_references
for each row execute function public.set_updated_at();

alter table public.face_references enable row level security;

create policy "Users read consented face references" on public.face_references
for select to authenticated
using (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.consent_records c
    where c.user_id = face_references.user_id
      and c.person_id = face_references.person_id
      and c.consent_type = 'identification'
      and c.consent_status = 'granted'
  )
);

create policy "Users create consented face references" on public.face_references
for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.consent_records c
    where c.user_id = face_references.user_id
      and c.person_id = face_references.person_id
      and c.consent_type = 'identification'
      and c.consent_status = 'granted'
  )
);

create policy "Users update consented face references" on public.face_references
for update to authenticated
using (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.consent_records c
    where c.user_id = face_references.user_id
      and c.person_id = face_references.person_id
      and c.consent_type = 'identification'
      and c.consent_status = 'granted'
  )
)
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.consent_records c
    where c.user_id = face_references.user_id
      and c.person_id = face_references.person_id
      and c.consent_type = 'identification'
      and c.consent_status = 'granted'
  )
);

create policy "Users delete own face references" on public.face_references
for delete to authenticated
using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.face_references to authenticated;
