import { useEffect, useState } from 'react'
import { ArrowUpRight, Check, Fingerprint, UserPlus, UsersRound, X } from 'lucide-react'
import { PersonAvatar } from '../components/recognition/PersonAvatar'
import { PersonMemoryCard } from '../components/recognition/PersonMemoryCard'
import { GlassPanel } from '../components/shared/GlassPanel'
import type { Person } from '../types'
import { useAuth } from '../integrations/supabase/AuthContext'
import { peopleService } from '../integrations/supabase/services/people'
import { consentService } from '../integrations/supabase/services/consent'
import type { PersonRecord } from '../integrations/supabase/database.types'
import { toast } from 'sonner'
import { useRecognition } from '../recognition/RecognitionContext'

function toPerson(person: PersonRecord): Person { return { id: person.id, name: person.full_name, relationship: person.relationship, lastConversation: person.description || 'No notes added.', lastInteraction: new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(person.updated_at)), location: 'Not recorded', initials: person.full_name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() } }

export function People() {
  const auth = useAuth()
  const recognition = useRecognition()
  const [selected, setSelected] = useState<Person | null>(null)
  const [editPerson, setEditPerson] = useState<Person | null>(null)
  const [editForm, setEditForm] = useState({ full_name: '', relationship: '' })
  const [editSaving, setEditSaving] = useState(false)
  const [people, setPeople] = useState<Person[]>([])
  const [loading, setLoading] = useState(auth.configured)
  const [addOpen, setAddOpen] = useState(false)
  const [newPerson, setNewPerson] = useState({ full_name: '', relationship: '', description: '' })
  const [saving, setSaving] = useState(false)
  async function addPerson(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true)
    try {
      const saved = await peopleService.create(newPerson)
      setPeople((items) => [...items, toPerson(saved)].sort((left, right) => left.name.localeCompare(right.name)))
      setNewPerson({ full_name: '', relationship: '', description: '' }); setAddOpen(false)
      toast.success('Person added. Get their consent before enrollment or storing conversations.')
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Person could not be added.') }
    finally { setSaving(false) }
  }
  async function savePersonDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editPerson) return
    setEditSaving(true)
    try {
      const saved = await peopleService.update(editPerson.id, { full_name: editForm.full_name.trim(), relationship: editForm.relationship.trim() })
      const updated = toPerson(saved)
      setPeople((items) => items.map((item) => item.id === updated.id ? updated : item))
      setSelected(updated); setEditPerson(null)
      toast.success('Profile details updated.')
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Profile details could not be updated.') }
    finally { setEditSaving(false) }
  }
  useEffect(() => {
    if (!auth.configured) { setPeople([]); setLoading(false); return }
    let cancelled = false
    setPeople([]); setLoading(true)
    void peopleService.list().then((rows) => { if (!cancelled) setPeople(rows.map(toPerson)) }).catch((error: unknown) => { if (!cancelled) toast.error(error instanceof Error ? error.message : 'People could not be loaded.') }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [auth.configured, recognition.samples.length])
  return <main className="content-page">
    <div className="page-heading"><div><span className="eyebrow-label"><UsersRound size={15} /> YOUR PEOPLE</span><h1>Familiar faces</h1><p>People you care about, kept close.</p></div>{auth.configured && <button className="primary-button" type="button" onClick={() => setAddOpen(true)}><UserPlus size={16} /> Add a person</button>}</div>
    {addOpen && auth.configured && <GlassPanel className="reminder-form-panel"><div className="form-heading"><div><strong>Enroll someone you know</strong><p>Only add a person with their consent or appropriate authorisation.</p></div><button className="icon-quiet" type="button" aria-label="Close add person form" onClick={() => setAddOpen(false)}><X size={19} /></button></div><form className="reminder-form" onSubmit={(event) => void addPerson(event)}><label>Full name<input required autoFocus maxLength={120} value={newPerson.full_name} onChange={(event) => setNewPerson({ ...newPerson, full_name: event.target.value })} /></label><label>Relationship<input maxLength={80} value={newPerson.relationship} onChange={(event) => setNewPerson({ ...newPerson, relationship: event.target.value })} placeholder="For example, daughter" /></label><label>Notes <span className="optional-label">(optional)</span><textarea maxLength={1000} rows={3} value={newPerson.description} onChange={(event) => setNewPerson({ ...newPerson, description: event.target.value })} /></label><div className="form-actions"><button className="quiet-button" type="button" onClick={() => setAddOpen(false)}>Cancel</button><button className="primary-button" disabled={saving} type="submit"><Check size={16} /> {saving ? 'Saving…' : 'Add person'}</button></div></form></GlassPanel>}
    {selected && <PersonMemoryCard person={selected} onClose={() => setSelected(null)} onEdit={() => { setEditForm({ full_name: selected.name, relationship: selected.relationship || '' }); setEditPerson(selected) }} />}
    {editPerson && <GlassPanel className="reminder-form-panel"><div className="form-heading"><div><strong>Edit profile details</strong><p>The profile picture is managed separately.</p></div><button className="icon-quiet" type="button" aria-label="Close edit profile form" onClick={() => setEditPerson(null)}><X size={19} /></button></div><form className="reminder-form" onSubmit={(event) => void savePersonDetails(event)}><label>Name<input required maxLength={120} value={editForm.full_name} onChange={(event) => setEditForm({ ...editForm, full_name: event.target.value })} /></label><label>Relationship <span className="optional-label">(optional)</span><input maxLength={80} value={editForm.relationship} onChange={(event) => setEditForm({ ...editForm, relationship: event.target.value })} placeholder="For example, daughter" /></label><div className="form-actions"><button className="quiet-button" type="button" onClick={() => setEditPerson(null)}>Cancel</button><button className="primary-button" disabled={editSaving} type="submit">{editSaving ? 'Saving…' : 'Save details'}</button></div></form></GlassPanel>}
    {loading ? <div className="empty-state" role="status">Loading your people…</div> : people.length === 0 ? <div className="empty-state"><UsersRound size={23} /><strong>{auth.configured ? 'No people added yet' : 'Connect Supabase to manage people'}</strong><span>{auth.configured ? 'Add someone you know to begin building their profile.' : 'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to load your account data.'}</span></div> : <div className="people-grid">{people.map((person) => <PersonTile key={person.id} person={person} selected={selected?.id === person.id} onSelect={() => setSelected(person)} enrolled={recognition.samples.some((sample) => sample.personId === person.id)} onRemove={() => recognition.remove(person.id)} />)}</div>}
    {auth.configured && <GlassPanel className="privacy-card"><div className="privacy-icon"><UsersRound size={19} /></div><div><strong>Smart Glasses enrollment</strong><p>Scan consenting participants from the live camera. Add or change their photo and relationship here whenever you like.</p></div></GlassPanel>}
  </main>
}

function PersonTile({ person, selected, onSelect, enrolled, onRemove }: { person: Person; selected: boolean; onSelect: () => void; enrolled: boolean; onRemove: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  async function removeEnrollment() {
    setBusy(true)
    try {
      const records = await consentService.list(person.id)
      for (const record of records.filter((item) => item.consent_type === 'identification' && item.consent_status === 'granted')) await consentService.withdraw(record.id)
      await onRemove(); toast.success('Face reference removed and identification consent withdrawn.')
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not withdraw identification consent.') }
    finally { setBusy(false) }
  }
  return <GlassPanel as="div" className={`person-tile-panel ${selected ? 'selected' : ''}`}>
    <PersonAvatar person={person} size="small" />
    <button className="person-tile-select" onClick={onSelect} type="button" aria-pressed={selected}><span className="person-tile-copy"><strong>{person.name}</strong><span>{person.relationship || 'Relationship not added'}</span><small>Last seen {person.lastInteraction}</small></span><ArrowUpRight size={17} className="tile-arrow" /></button>
    {enrolled ? <button className="quiet-button recognition-enroll-toggle" type="button" disabled={busy} onClick={() => void removeEnrollment()}><Fingerprint size={15} /> Remove face enrollment</button> : <small className="recognition-photo-help">Scan to enrol in Smart Glasses</small>}
  </GlassPanel>
}
