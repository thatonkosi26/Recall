import { useState } from 'react'
import { ArrowUpRight, UsersRound } from 'lucide-react'
import { demoPeople } from '../data/mockData'
import { PersonAvatar } from '../components/recognition/PersonAvatar'
import { PersonMemoryCard } from '../components/recognition/PersonMemoryCard'
import { GlassPanel } from '../components/shared/GlassPanel'
import type { Person } from '../types'

export function People() {
  const [selected, setSelected] = useState<Person | null>(null)
  return (
    <main className="content-page">
      <div className="page-heading"><div><span className="eyebrow-label"><UsersRound size={15} /> YOUR PEOPLE</span><h1>Familiar faces</h1><p>People you care about, kept close.</p></div><span className="demo-tag">Example people</span></div>
      {selected && <PersonMemoryCard person={selected} onClose={() => setSelected(null)} />}
      <div className="people-grid">{demoPeople.map((person) => (
        <GlassPanel as="div" className={`person-tile-panel ${selected?.id === person.id ? 'selected' : ''}`} key={person.id}>
          <PersonAvatar person={person} size="small" />
          <button className="person-tile-select" onClick={() => setSelected(person)} type="button" aria-pressed={selected?.id === person.id}>
            <span className="person-tile-copy"><strong>{person.name}</strong><span>{person.relationship}</span><small>Last seen {person.lastInteraction}</small></span><ArrowUpRight size={17} className="tile-arrow" />
          </button>
        </GlassPanel>
      ))}</div>
      <GlassPanel className="privacy-card"><div className="privacy-icon"><UsersRound size={19} /></div><div><strong>Added by you</strong><p>People shown here are examples. In the finished app, you will choose who Recall remembers.</p></div></GlassPanel>
    </main>
  )
}
