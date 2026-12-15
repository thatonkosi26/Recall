import { supabase } from '../client'
import type { ConversationRecord } from '../database.types'

function client() { if (!supabase) throw new Error('Supabase is not configured.'); return supabase }
export type ConversationInput = Pick<ConversationRecord, 'person_id' | 'summary'> & Partial<Pick<ConversationRecord, 'conversation_date' | 'location_name'>>

export const conversationsService = {
  async list() { const { data, error } = await client().from('conversations').select('*').order('conversation_date', { ascending: false }); if (error) throw error; return data },
  async create(input: ConversationInput) { const { data, error } = await client().from('conversations').insert(input).select().single(); if (error) throw error; return data },
  async update(id: string, input: Partial<ConversationInput>) { const { data, error } = await client().from('conversations').update(input).eq('id', id).select().single(); if (error) throw error; return data },
  async remove(id: string) { const { error } = await client().from('conversations').delete().eq('id', id); if (error) throw error },
}
