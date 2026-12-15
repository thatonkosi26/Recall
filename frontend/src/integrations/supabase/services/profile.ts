import { supabase } from '../client'

function client() { if (!supabase) throw new Error('Supabase is not configured.'); return supabase }
export const profileService = {
  async get() { const { data: { user }, error: authError } = await client().auth.getUser(); if (authError) throw authError; if (!user) throw new Error('Sign in to view your profile.'); const { data, error } = await client().from('profiles').select('*').eq('id', user.id).single(); if (error) throw error; return data },
  async update(fullName: string) { const { data: { user }, error: authError } = await client().auth.getUser(); if (authError) throw authError; if (!user) throw new Error('Sign in to update your profile.'); const { data, error } = await client().from('profiles').update({ full_name: fullName }).eq('id', user.id).select().single(); if (error) throw error; return data },
}
