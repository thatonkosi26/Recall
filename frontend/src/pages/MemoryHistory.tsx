import { useEffect, useState } from 'react'
import { BookOpen, MapPin, MessageSquareText } from 'lucide-react'
import { GlassPanel } from '../components/shared/GlassPanel'
import { useAuth } from '../integrations/supabase/AuthContext'
import { conversationsService } from '../integrations/supabase/services/conversations'
import { peopleService } from '../integrations/supabase/services/people'
import type { Memory } from '../types'
import { toast } from 'sonner'

export function MemoryHistory() {
  const auth = useAuth()
  const [memories, setMemories] = useState<Memory[]>([])
  const [loading, setLoading] = useState(auth.configured)
  useEffect(() => {
    if (!auth.configured) { setMemories([]); setLoading(false); return }
    let cancelled = false
    setMemories([])
    setLoading(true)
    void Promise.all([conversationsService.list(), peopleService.list()]).then(([rows, people]) => {
      const names = new Map(people.map((person) => [person.id, person.full_name]))
      if (!cancelled) setMemories(rows.map((row): Memory => ({ id: row.id, person: names.get(row.person_id) ?? 'Enrolled person', summary: row.summary, date: new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(row.conversation_date)), location: row.location_name ?? 'Location not recorded' })))
    }).catch((error: unknown) => { if (!cancelled) toast.error(error instanceof Error ? error.message : 'Memories could not be loaded.') }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [auth.configured])
  return (
    <main className="content-page">
      <div className="page-heading"><div><span className="eyebrow-label"><BookOpen size={15} /> YOUR MEMORIES</span><h1>Little things to remember</h1><p>Approved conversation notes, together in one place.</p></div><span className="demo-tag">Private memories</span></div>
      {loading ? <div className="empty-state" role="status">Loading your memories…</div> : memories.length === 0 ? <div className="empty-state"><MessageSquareText size={23} /><strong>{auth.configured ? 'No memories saved yet' : 'Connect Supabase to view memories'}</strong><span>{auth.configured ? 'Approved conversation summaries will appear here.' : 'Set your Supabase environment variables to load your account data.'}</span></div> : <div className="memory-list">{memories.map((memory) => <GlassPanel className="history-card" key={memory.id}>
        <span className="history-icon"><MessageSquareText size={19} /></span><div className="history-content"><div className="history-meta"><strong>{memory.person}</strong><time>{memory.date}</time></div><p>{memory.summary}</p><span className="history-location"><MapPin size={14} /> {memory.location}</span></div>
      </GlassPanel>)}</div>}
      <p className="page-note">Only approved summaries are stored. Raw audio and video are not stored.</p>
    </main>
  )
}
