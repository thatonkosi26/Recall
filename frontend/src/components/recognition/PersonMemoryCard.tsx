import { Clock3, MapPin, MessageSquareText, X } from 'lucide-react'
import { GlassPanel } from '../shared/GlassPanel'
import { PersonAvatar } from './PersonAvatar'
import type { Person } from '../../types'

export function PersonMemoryCard({ person, onClose }: { person: Person; onClose?: () => void }) {
  return (
    <GlassPanel className="person-card" aria-label={`Memory card for ${person.name}`}>
      <div className="person-heading">
        <PersonAvatar person={person} />
        <div className="person-identity"><h2>{person.name}</h2><p>{person.relationship}</p></div>
        {onClose && <button className="icon-quiet close-panel" type="button" aria-label="Close person information" onClick={onClose}><X size={19} /></button>}
      </div>
      <div className="panel-rule" />
      <div className="memory-snippet"><MessageSquareText size={20} /><div><strong>Last conversation</strong><p>{person.lastConversation}</p></div></div>
      <div className="person-facts"><span><Clock3 size={17} /> Last seen {person.lastInteraction}</span><span><MapPin size={17} /> {person.location}</span></div>
      <p className="mock-caption">Example memory · Not from live recognition</p>
    </GlassPanel>
  )
}
