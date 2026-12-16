import { supabase } from '../client'
import type { ConversationRecord, MemoryRecord } from '../database.types'

function client() { if (!supabase) throw new Error('Supabase is not configured.'); return supabase }

export const conversationsService = {
  async list() { const { data, error } = await client().from('conversations').select('*').order('started_at', { ascending: false }); if (error) throw error; return data },
  async start(consentAcknowledged: boolean) {
    if (!consentAcknowledged) throw new Error('Confirm that everyone present has been informed and agreed before starting.')
    const { data, error } = await client().from('conversations').insert({ conversation_date: new Date().toISOString(), started_at: new Date().toISOString(), processing_status: 'listening', consent_acknowledged_at: new Date().toISOString(), summary_status: 'ai_generated' }).select().single()
    if (error) throw error
    return data
  },
  async markProcessing(id: string, startedAt: string) {
    const endedAt = new Date()
    const duration = Math.max(0, Math.floor((endedAt.getTime() - new Date(startedAt).getTime()) / 1000))
    const { data, error } = await client().from('conversations').update({ processing_status: 'processing', ended_at: endedAt.toISOString(), duration_seconds: duration }).eq('id', id).eq('processing_status', 'listening').select().single()
    if (error) throw error
    return data
  },
  async process(id: string, transcript: string) {
    const { data, error } = await client().functions.invoke('analyze-conversation', { body: { conversationId: id, transcript } })
    if (error) {
      let detail = error.message
      try {
        const context = (error as Error & { context?: Response }).context
        const body = await context?.clone().json() as { error?: string } | undefined
        if (body?.error) detail = body.error
      } catch { /* Supabase may expose no JSON body for transport errors. */ }
      throw new Error(detail || 'Conversation analysis failed. Your temporary transcript is still available for retry.')
    }
    return data as { status: string; meaningful?: boolean; candidateMemoryCount?: number }
  },
  async retry(id: string, transcript: string) {
    const { data, error } = await client().from('conversations').update({ processing_status: 'processing' }).eq('id', id).eq('processing_status', 'failed').select('id').single()
    if (error) throw error
    if (!data) throw new Error('This session is no longer available to retry.')
    return conversationsService.process(id, transcript)
  },
  async fail(id: string) { const { error } = await client().from('conversations').update({ processing_status: 'failed' }).eq('id', id); if (error) throw error },
  async cancel(id: string) { const { error } = await client().from('conversations').delete().eq('id', id); if (error) throw error },
  async remove(id: string) { const { error } = await client().from('conversations').delete().eq('id', id); if (error) throw error },
  async update(id: string, input: Partial<Pick<ConversationRecord, 'summary_status' | 'person_id'>>) { const { data, error } = await client().from('conversations').update(input).eq('id', id).select().single(); if (error) throw error; return data },
}

export const memoriesService = {
  async list() { const { data, error } = await client().from('memories').select('*').order('created_at', { ascending: false }); if (error) throw error; return data },
  async update(id: string, input: Partial<Pick<MemoryRecord, 'description' | 'event_date' | 'date_context' | 'place'>>) { const { data, error } = await client().from('memories').update(input).eq('id', id).eq('verification_status', 'pending').select().single(); if (error) throw error; return data },
  async confirm(id: string) { const { data, error } = await client().from('memories').update({ verification_status: 'confirmed', confirmed_at: new Date().toISOString() }).eq('id', id).eq('verification_status', 'pending').select().single(); if (error) throw error; return data },
  async reject(id: string) { const { error } = await client().from('memories').delete().eq('id', id).eq('verification_status', 'pending'); if (error) throw error },
  async remove(id: string) { const { error } = await client().from('memories').delete().eq('id', id); if (error) throw error },
}
