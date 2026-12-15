import { Clock3, MapPin, MessageSquareText, Pencil, X } from 'lucide-react'
import { GlassPanel } from '../shared/GlassPanel'
import { PersonAvatar } from './PersonAvatar'
import type { Person } from '../../types'

export function PersonMemoryCard({ person, onClose, onEdit }: { person: Person; onClose?: () => void; onEdit?: () => void }) {
  return (
    <GlassPanel className="person-card" aria-label={`Memory card for ${person.name}`}>
      <div className="person-heading">
        <PersonAvatar person={person} />
        <div className="person-identity"><h2>{person.name}</h2><p>{person.relationship || 'Relationship not added'}</p></div>
        {onEdit && <button className="icon-quiet" type="button" aria-label={`Edit ${person.name} details`} onClick={onEdit}><Pencil size={16} /></button>}
        {onClose && <button className="icon-quiet close-panel" type="button" aria-label="Close person information" onClick={onClose}><X size={19} /></button>}
      </div>
      <div className="panel-rule" />
      <div className="memory-snippet"><MessageSquareText size={20} /><div><strong>Notes</strong><p>{person.lastConversation || 'No notes added.'}</p></div></div>
      <div className="person-facts"><span><Clock3 size={17} /> Profile updated {person.lastInteraction}</span><span><MapPin size={17} /> {person.location || 'Not recorded'}</span></div>
    </GlassPanel>
  )
}
