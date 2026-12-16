import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const migration = await readFile(new URL('../supabase/migrations/20261215000100_recall_foundation.sql', import.meta.url), 'utf8')
const phase6bMigration = await readFile(new URL('../supabase/migrations/20261215000300_conversation_memory_pipeline.sql', import.meta.url), 'utf8')

test('migration defines the application tables and enables RLS on each', () => {
  for (const table of ['profiles', 'people', 'conversations', 'reminders', 'consent_records']) {
    assert.match(migration, new RegExp(`create table public\\.${table}\\s*\\(`, 'i'), `${table} table is missing`)
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security`, 'i'), `${table} RLS is missing`)
  }
})

test('dependent records constrain person and account ownership together', () => {
  for (const constraint of ['conversations_person_owner_fk', 'reminders_person_owner_fk', 'consent_person_owner_fk']) {
    assert.match(migration, new RegExp(`constraint ${constraint} foreign key \\(person_id, user_id\\) references public\\.people\\(id, user_id\\)`, 'i'))
  }
})

test('profile images use a private, size and MIME restricted bucket with user-scoped policies', () => {
  assert.match(migration, /values\s*\('person-profile-images',\s*'person-profile-images',\s*false,\s*8388608/i)
  assert.match(migration, /array\['image\/jpeg',\s*'image\/png',\s*'image\/webp'\]/i)
  for (const operation of ['read', 'upload', 'update', 'delete']) {
    assert.match(migration, new RegExp(`Owners ${operation} profile images`, 'i'))
  }
  assert.ok((migration.match(/storage\.foldername\(name\)\)\[1\] = \(select auth\.uid\(\)\)::text/gi) ?? []).length >= 4)
})

test('table policies are limited to authenticated users and current account ownership', () => {
  assert.equal((migration.match(/for all to authenticated using \(\(select auth\.uid\(\)\) = user_id\) with check \(\(select auth\.uid\(\)\) = user_id\)/gi) ?? []).length, 4)
  assert.doesNotMatch(migration, /create policy .*\bto anon\b/i)
})

test('Phase 6B extends conversations and protects source-linked memories with RLS', () => {
  assert.match(phase6bMigration, /alter table public\.conversations[\s\S]*?add column processing_status/i)
  assert.match(phase6bMigration, /create table public\.memories/i)
  assert.match(phase6bMigration, /alter table public\.memories enable row level security/i)
  assert.match(phase6bMigration, /foreign key \(source_conversation_id, user_id\)[\s\S]*?references public\.conversations\(id, user_id\) on delete cascade/i)
  assert.match(phase6bMigration, /create or replace function public\.persist_conversation_analysis/i)
  assert.doesNotMatch(phase6bMigration, /transcript\s+text|audio\s+bytea/i)
})
