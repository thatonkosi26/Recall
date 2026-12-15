import { BookOpen, MapPin, MessageSquareText } from 'lucide-react'
import { demoMemories } from '../data/mockData'
import { GlassPanel } from '../components/shared/GlassPanel'

export function MemoryHistory() {
  return (
    <main className="content-page">
      <div className="page-heading"><div><span className="eyebrow-label"><BookOpen size={15} /> YOUR MEMORIES</span><h1>Little things to remember</h1><p>A few conversation notes, together in one place.</p></div><span className="demo-tag">Example memories</span></div>
      <div className="memory-list">{demoMemories.map((memory) => <GlassPanel className="history-card" key={memory.id}>
        <span className="history-icon"><MessageSquareText size={19} /></span><div className="history-content"><div className="history-meta"><strong>{memory.person}</strong><time>{memory.date}</time></div><p>{memory.summary}</p><span className="history-location"><MapPin size={14} /> {memory.location}</span></div>
      </GlassPanel>)}</div>
      <p className="page-note">These are sample notes for the design preview. No conversations have been recorded or summarised.</p>
    </main>
  )
}
