import { supabase } from '../client'
import type { Sample } from '../../../recognition/matching.js'

function client() { if (!supabase) throw new Error('Supabase is not configured.'); return supabase }

export const faceReferenceService = {
  async list(): Promise<Sample[]> {
    const { data, error } = await client().from('face_references').select('person_id, embedding').order('created_at')
    if (error) throw error
    return data.map((row) => ({ personId: row.person_id, embedding: row.embedding }))
  },
  async save(sample: Sample) {
    const { error } = await client().from('face_references').upsert({ person_id: sample.personId, embedding: sample.embedding }, { onConflict: 'person_id' })
    if (error) throw error
  },
  async remove(personId: string) {
    const { error } = await client().from('face_references').delete().eq('person_id', personId)
    if (error) throw error
  },
}
