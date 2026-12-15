import { supabase } from '../client'
import type { PersonRecord } from '../database.types'

export type PersonInput = Pick<PersonRecord, 'full_name'> & Partial<Pick<PersonRecord, 'relationship' | 'description' | 'profile_image_path'>>

function client() { if (!supabase) throw new Error('Supabase is not configured.') ; return supabase }

export const peopleService = {
  async list() { const { data, error } = await client().from('people').select('*').order('full_name'); if (error) throw error; return data },
  async create(input: PersonInput) { const { data, error } = await client().from('people').insert(input).select().single(); if (error) throw error; return data },
  async update(id: string, input: Partial<PersonInput>) { const { data, error } = await client().from('people').update(input).eq('id', id).select().single(); if (error) throw error; return data },
  async remove(id: string) { const { error } = await client().from('people').delete().eq('id', id); if (error) throw error },
}
