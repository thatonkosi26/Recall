import { supabase } from '../client'
import type { ReminderRecord } from '../database.types'

function client() { if (!supabase) throw new Error('Supabase is not configured.'); return supabase }
export type ReminderInput = Pick<ReminderRecord, 'title' | 'reminder_date'> & Partial<Pick<ReminderRecord, 'person_id' | 'description' | 'kind' | 'reminder_time' | 'is_completed'>>

export const remindersService = {
  async list() { const { data, error } = await client().from('reminders').select('*').order('reminder_date'); if (error) throw error; return data },
  async create(input: ReminderInput) { const { data, error } = await client().from('reminders').insert(input).select().single(); if (error) throw error; return data },
  async update(id: string, input: Partial<ReminderInput>) { const { data, error } = await client().from('reminders').update(input).eq('id', id).select().single(); if (error) throw error; return data },
  async remove(id: string) { const { error } = await client().from('reminders').delete().eq('id', id); if (error) throw error },
}
