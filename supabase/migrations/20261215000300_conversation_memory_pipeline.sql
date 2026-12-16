-- Extend the existing conversation record. Transcript and audio columns are intentionally absent.
alter table public.conversations alter column person_id drop not null;
alter table public.conversations alter column summary drop not null;
alter table public.conversations drop constraint if exists conversations_summary_check;
alter table public.conversations
  add column started_at timestamptz,
  add column ended_at timestamptz,
  add column duration_seconds integer not null default 0 check (duration_seconds between 0 and 86400),
  add column processing_status text not null default 'completed' check (processing_status in ('pending', 'listening', 'processing', 'completed', 'failed', 'cancelled')),
  add column analysis_started_at timestamptz,
  add column summary_status text not null default 'reviewed' check (summary_status in ('ai_generated', 'reviewed')),
  add column consent_acknowledged_at timestamptz,
  add column topics text[] not null default '{}',
  add column important_events jsonb not null default '[]'::jsonb,
  add column relationships_mentioned text[] not null default '{}',
  add column people_mentioned text[] not null default '{}',
  add column places_mentioned text[] not null default '{}',
  add column dates_and_approximate_dates text[] not null default '{}',
  add column uncertainties text[] not null default '{}',
  add column potential_contradictions text[] not null default '{}';
update public.conversations set started_at = conversation_date where started_at is null;
alter table public.conversations alter column started_at set default now();
alter table public.conversations alter column started_at set not null;
alter table public.conversations add constraint conversations_summary_length
  check (summary is null or char_length(trim(summary)) between 1 and 5000);
alter table public.conversations add constraint conversations_id_user_unique unique (id, user_id);

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  description text not null check (char_length(trim(description)) between 1 and 1200),
  people_mentioned text[] not null default '{}',
  event_date date,
  date_context text check (date_context is null or char_length(date_context) <= 160),
  place text check (place is null or char_length(place) <= 160),
  confidence numeric(4,3) not null check (confidence between 0 and 1),
  evidence_type text not null check (evidence_type in ('explicit', 'inferred', 'uncertain')),
  verification_status text not null default 'pending' check (verification_status in ('pending', 'confirmed')),
  source_conversation_id uuid not null,
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint memories_confirmation_state check ((verification_status = 'confirmed') = (confirmed_at is not null)),
  constraint memories_source_owner_fk foreign key (source_conversation_id, user_id)
    references public.conversations(id, user_id) on delete cascade
);

create index conversations_user_started_idx on public.conversations(user_id, started_at desc);
create index conversations_processing_idx on public.conversations(user_id, processing_status);
create index memories_user_status_idx on public.memories(user_id, verification_status, created_at desc);
create index memories_source_idx on public.memories(source_conversation_id);

create trigger memories_updated_at before update on public.memories
for each row execute function public.set_updated_at();

alter table public.memories enable row level security;
create policy "Users manage own memories" on public.memories
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.memories to authenticated;

-- Persist validated Gemini JSON and all candidate memories atomically under the caller's identity.
create or replace function public.persist_conversation_analysis(
  p_conversation_id uuid,
  p_summary text,
  p_analysis jsonb,
  p_memories jsonb
) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  v_owner uuid := auth.uid();
  v_memory jsonb;
begin
  if v_owner is null then raise exception 'Authentication required'; end if;
  if (p_summary is not null and char_length(trim(p_summary)) not between 1 and 5000)
    or (p_summary is null and jsonb_array_length(p_memories) > 0) then raise exception 'Invalid summary'; end if;
  if jsonb_typeof(p_memories) <> 'array' or jsonb_array_length(p_memories) > 30 then raise exception 'Invalid memories'; end if;

  update public.conversations set
    summary = p_summary,
    topics = coalesce(array(select jsonb_array_elements_text(p_analysis->'topics')), '{}'),
    important_events = coalesce(p_analysis->'important_events', '[]'::jsonb),
    relationships_mentioned = coalesce(array(select jsonb_array_elements_text(p_analysis->'relationships')), '{}'),
    people_mentioned = coalesce(array(select jsonb_array_elements_text(p_analysis->'people_mentioned')), '{}'),
    places_mentioned = coalesce(array(select jsonb_array_elements_text(p_analysis->'places_mentioned')), '{}'),
    dates_and_approximate_dates = coalesce(array(select jsonb_array_elements_text(p_analysis->'dates_and_approximate_dates')), '{}'),
    uncertainties = coalesce(array(select jsonb_array_elements_text(p_analysis->'uncertainties')), '{}'),
    potential_contradictions = coalesce(array(select jsonb_array_elements_text(p_analysis->'potential_contradictions')), '{}'),
    processing_status = 'completed', summary_status = 'ai_generated', updated_at = now()
  where id = p_conversation_id and user_id = v_owner and processing_status = 'processing'
    and consent_acknowledged_at is not null;
  if not found then raise exception 'Conversation is unavailable or not eligible for processing'; end if;

  for v_memory in select value from jsonb_array_elements(p_memories) loop
    insert into public.memories (user_id, description, people_mentioned, event_date, date_context, place, confidence, evidence_type, source_conversation_id)
    values (
      v_owner,
      trim(v_memory->>'description'),
      coalesce(array(select jsonb_array_elements_text(v_memory->'people_mentioned')), '{}'),
      nullif(v_memory->>'event_date', '')::date,
      nullif(trim(v_memory->>'date_context'), ''),
      nullif(trim(v_memory->>'place'), ''),
      (v_memory->>'confidence')::numeric,
      v_memory->>'evidence_type',
      p_conversation_id
    );
  end loop;
end;
$$;
revoke all on function public.persist_conversation_analysis(uuid, text, jsonb, jsonb) from public, anon;
grant execute on function public.persist_conversation_analysis(uuid, text, jsonb, jsonb) to authenticated;
