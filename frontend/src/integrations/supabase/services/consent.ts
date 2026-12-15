import { supabase } from '../client'
import type { ConsentRecord } from '../database.types'

function client() { if (!supabase) throw new Error('Supabase is not configured.'); return supabase }
export type ConsentInput = Pick<ConsentRecord, 'person_id' | 'consent_type' | 'consent_status'> & Partial<Pick<ConsentRecord, 'notes'>>

export const consentService = {
  async listAll() { const { data, error } = await client().from('consent_records').select('*').order('recorded_at', { ascending: false }); if (error) throw error; return data },
  async list(personId: string) { const { data, error } = await client().from('consent_records').select('*').eq('person_id', personId).order('recorded_at', { ascending: false }); if (error) throw error; return data },
  async record(input: ConsentInput) { const { data, error } = await client().from('consent_records').insert({ ...input, withdrawn_at: input.consent_status === 'withdrawn' ? new Date().toISOString() : null }).select().single(); if (error) throw error; return data },
  async withdraw(id: string) { const { data, error } = await client().from('consent_records').update({ consent_status: 'withdrawn', withdrawn_at: new Date().toISOString() }).eq('id', id).select().single(); if (error) throw error; return data },
}
