import { useCallback, useEffect, useState } from 'react'
import { BookOpen, Check, Clock3, MapPin, MessageSquareText, Pencil, Trash2, X } from 'lucide-react'
import { GlassPanel } from '../components/shared/GlassPanel'
import { useAuth } from '../integrations/supabase/AuthContext'
import { conversationsService, memoriesService } from '../integrations/supabase/services/conversations'
import type { ConversationRecord, MemoryRecord } from '../integrations/supabase/database.types'
import { toast } from 'sonner'

type EditForm = { description: string; event_date: string; date_context: string; place: string }

export function MemoryHistory() {
  const auth = useAuth()
  const [conversations, setConversations] = useState<ConversationRecord[]>([])
  const [memories, setMemories] = useState<MemoryRecord[]>([])
  const [loading, setLoading] = useState(auth.configured)
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState<EditForm>({ description: '', event_date: '', date_context: '', place: '' })
  const [busyId, setBusyId] = useState('')
  const historyConversations = conversations

  const refresh = useCallback(async () => {
    const [conversationRows, memoryRows] = await Promise.all([conversationsService.list(), memoriesService.list()])
    setConversations(conversationRows); setMemories(memoryRows)
  }, [])
  useEffect(() => {
    if (!auth.configured) { setLoading(false); return }
    let cancelled = false
    void refresh().catch((error: unknown) => { if (!cancelled) toast.error(error instanceof Error ? error.message : 'Memories could not be loaded.') }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [auth.configured, refresh])

  async function withBusy(id: string, action: () => Promise<void>, message: string) {
    setBusyId(id)
    try { await action(); await refresh(); toast.success(message) }
    catch (error) { toast.error(error instanceof Error ? error.message : 'The change could not be saved.') }
    finally { setBusyId('') }
  }
  function beginEdit(memory: MemoryRecord) {
    setEditing(memory.id); setForm({ description: memory.description, event_date: memory.event_date ?? '', date_context: memory.date_context ?? '', place: memory.place ?? '' })
  }
  async function saveEdit(memory: MemoryRecord) {
    await withBusy(memory.id, async () => {
      await memoriesService.update(memory.id, { description: form.description.trim(), event_date: form.event_date || null, date_context: form.date_context.trim() || null, place: form.place.trim() || null })
      setEditing(null)
    }, 'Candidate memory updated.')
  }

  return <main className="content-page memory-history-page">
    <div className="page-heading"><div><span className="eyebrow-label"><BookOpen size={15} /> YOUR MEMORIES</span><h1>Little things to remember</h1><p>Review AI suggestions before treating them as personal facts.</p></div><span className="demo-tag">Prototype</span></div>

    <section aria-labelledby="pending-memories-heading">
      <div className="memory-section-heading"><h2 id="pending-memories-heading">Needs your review</h2><span>{memories.filter((memory) => memory.verification_status === 'pending').length}</span></div>
      {loading ? <div className="empty-state" role="status">Loading memories…</div> : memories.filter((memory) => memory.verification_status === 'pending').length === 0 ? <div className="empty-state"><Clock3 size={22} /><strong>No candidate memories waiting</strong><span>New suggestions from conversations will appear here for review.</span></div> : <div className="memory-list">{memories.filter((memory) => memory.verification_status === 'pending').map((memory) => <MemoryCard key={memory.id} memory={memory} conversation={conversations.find((conversation) => conversation.id === memory.source_conversation_id)} editing={editing === memory.id} form={form} setForm={setForm} busy={busyId === memory.id} onEdit={() => beginEdit(memory)} onSave={() => void saveEdit(memory)} onCancel={() => setEditing(null)} onConfirm={() => void withBusy(memory.id, () => memoriesService.confirm(memory.id).then(() => undefined), 'Memory confirmed.')} onReject={() => void withBusy(memory.id, () => memoriesService.reject(memory.id), 'Candidate rejected and deleted.')} onDelete={() => void withBusy(memory.id, () => memoriesService.remove(memory.id), 'Memory deleted.')} />)}</div>}
    </section>

    <section aria-labelledby="confirmed-memories-heading">
      <div className="memory-section-heading"><h2 id="confirmed-memories-heading">Confirmed memories</h2><span>{memories.filter((memory) => memory.verification_status === 'confirmed').length}</span></div>
      {memories.filter((memory) => memory.verification_status === 'confirmed').length === 0 ? <div className="empty-state"><strong>No confirmed memories yet</strong><span>Confirm accurate candidates above to keep them here.</span></div> : <div className="memory-list">{memories.filter((memory) => memory.verification_status === 'confirmed').map((memory) => <MemoryCard key={memory.id} memory={memory} conversation={conversations.find((conversation) => conversation.id === memory.source_conversation_id)} editing={false} form={form} setForm={setForm} busy={busyId === memory.id} onEdit={() => undefined} onSave={() => undefined} onCancel={() => undefined} onConfirm={() => undefined} onReject={() => undefined} onDelete={() => void withBusy(memory.id, () => memoriesService.remove(memory.id), 'Memory deleted.')} />)}</div>}
    </section>

    <section aria-labelledby="conversation-summaries-heading">
      <div className="memory-section-heading"><h2 id="conversation-summaries-heading">Conversation summaries</h2><span>{conversations.filter((conversation) => conversation.summary).length}</span></div>
      {historyConversations.length === 0 ? <div className="empty-state"><MessageSquareText size={22} /><strong>{auth.configured ? 'No conversation sessions saved yet' : 'Connect Supabase to view conversations'}</strong><span>Completed and interrupted prototype sessions appear here without the full transcript.</span></div> : <div className="memory-list">{historyConversations.map((conversation) => <ConversationCard key={conversation.id} conversation={conversation} busy={busyId === conversation.id} onReview={() => void withBusy(conversation.id, () => conversationsService.update(conversation.id, { summary_status: 'reviewed' }).then(() => undefined), 'Summary marked as reviewed.')} onDelete={() => void withBusy(conversation.id, () => conversationsService.remove(conversation.id), 'Conversation and its candidate memories deleted.')} />)}</div>}
    </section>
    <p className="page-note">Full transcripts and raw audio are not saved by Recall. AI-generated summaries remain labeled until reviewed. Candidate memories are pending until you confirm them.</p>
  </main>
}

function MemoryCard({ memory, conversation, editing, form, setForm, busy, onEdit, onSave, onCancel, onConfirm, onReject, onDelete }: { memory: MemoryRecord; conversation?: ConversationRecord; editing: boolean; form: EditForm; setForm: (form: EditForm) => void; busy: boolean; onEdit: () => void; onSave: () => void; onCancel: () => void; onConfirm: () => void; onReject: () => void; onDelete: () => void }) {
  const pending = memory.verification_status === 'pending'
  return <GlassPanel className={`history-card candidate-memory ${pending ? 'is-pending' : 'is-confirmed'}`}>
    <span className="history-icon">{pending ? <Clock3 size={19} /> : <Check size={19} />}</span><div className="history-content">
      <div className="history-meta"><strong>{pending ? 'AI suggestion · pending confirmation' : 'Confirmed memory'}</strong><span className="memory-confidence">{memory.evidence_type} · {Math.round(memory.confidence * 100)}% confidence</span></div>
      {editing ? <div className="memory-edit-form"><label>Memory<textarea rows={3} maxLength={1200} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label><label>Date<input type="date" value={form.event_date} onChange={(event) => setForm({ ...form, event_date: event.target.value })} /></label><label>Approximate date or context<input maxLength={160} value={form.date_context} onChange={(event) => setForm({ ...form, date_context: event.target.value })} /></label><label>Place<input maxLength={160} value={form.place} onChange={(event) => setForm({ ...form, place: event.target.value })} /></label><div className="memory-actions"><button type="button" className="primary-button" disabled={busy || !form.description.trim()} onClick={onSave}><Check size={15} /> Save edit</button><button type="button" className="quiet-button" onClick={onCancel}>Cancel</button></div></div> : <p>{memory.description}</p>}
      {(memory.people_mentioned.length > 0 || memory.event_date || memory.date_context || memory.place) && <div className="memory-facts">{memory.people_mentioned.length > 0 && <span>People: {memory.people_mentioned.join(', ')}</span>}{memory.event_date && <time>{memory.event_date}</time>}{memory.date_context && <span>Approximate date: {memory.date_context}</span>}{memory.place && <span><MapPin size={13} /> {memory.place}</span>}</div>}
      {conversation?.summary && <details className="memory-source"><summary>Source conversation summary</summary><p>{conversation.summary}</p></details>}
      <div className="memory-actions">{pending && <><button type="button" className="primary-button" disabled={busy || editing} onClick={onConfirm}><Check size={15} /> Confirm</button><button type="button" className="quiet-button" disabled={busy || editing} onClick={onEdit}><Pencil size={15} /> Edit</button><button type="button" className="quiet-button" disabled={busy || editing} onClick={onReject}><X size={15} /> Reject</button></>}<button type="button" className="quiet-button" disabled={busy || editing} onClick={onDelete}><Trash2 size={15} /> Delete</button></div>
    </div>
  </GlassPanel>
}

function ConversationCard({ conversation, busy, onReview, onDelete }: { conversation: ConversationRecord; busy: boolean; onReview: () => void; onDelete: () => void }) {
  const hasSummary = Boolean(conversation.summary)
  return <GlassPanel className="history-card"><span className="history-icon"><MessageSquareText size={19} /></span><div className="history-content"><div className="history-meta"><strong>{hasSummary ? conversation.summary_status === 'ai_generated' ? 'AI-generated summary' : 'Reviewed summary' : `Session ${conversation.processing_status}`}</strong><time>{new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(conversation.started_at))}</time></div>{hasSummary ? <p>{conversation.summary}</p> : <p>{conversation.processing_status === 'completed' ? 'No meaningful information to remember was found.' : 'This session has no saved summary. Any temporary transcript is unavailable after leaving the capture page.'}</p>}{conversation.topics.length > 0 && <small>Topics: {conversation.topics.join(' · ')}</small>}{conversation.uncertainties.length > 0 && <small className="memory-warning">Uncertain: {conversation.uncertainties.join(' · ')}</small>}{conversation.potential_contradictions.length > 0 && <small className="memory-warning">Potential conflicts: {conversation.potential_contradictions.join(' · ')}</small>}
    <div className="memory-actions">{hasSummary && conversation.summary_status === 'ai_generated' && <button type="button" className="quiet-button" disabled={busy} onClick={onReview}><Check size={15} /> Mark reviewed</button>}<button type="button" className="quiet-button" disabled={busy} onClick={onDelete}><Trash2 size={15} /> Delete conversation</button></div></div></GlassPanel>
}
