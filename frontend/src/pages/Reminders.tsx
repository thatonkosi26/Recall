import { useEffect, useState } from 'react'
import { Bell, CalendarPlus, Check, X } from 'lucide-react'
import { toast } from 'sonner'
import { getDemoReminders } from '../data/mockData'
import { ReminderItem } from '../components/reminders/ReminderItem'
import { GlassPanel } from '../components/shared/GlassPanel'
import type { Reminder } from '../types'

const storageKey = 'recall-demo-reminders'
const blankForm = { title: '', date: '', time: '', kind: 'family' as Reminder['kind'] }

export function Reminders() {
  const [reminders, setReminders] = useState<Reminder[]>(getDemoReminders)
  const [form, setForm] = useState(blankForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(reminders)) }, [reminders])

  function saveReminder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (editingId) {
      setReminders((items) => items.map((item) => item.id === editingId ? { ...form, id: editingId } : item))
      toast.success('Reminder updated')
    } else {
      setReminders((items) => [...items, { ...form, id: crypto.randomUUID() }].sort((a, b) => a.date.localeCompare(b.date)))
      toast.success('Reminder added')
    }
    setForm(blankForm)
    setEditingId(null)
    setFormOpen(false)
  }

  function editReminder(reminder: Reminder) {
    setForm({ title: reminder.title, date: reminder.date, time: reminder.time ?? '', kind: reminder.kind })
    setEditingId(reminder.id)
    setFormOpen(true)
  }

  function deleteReminder(id: string) {
    setReminders((items) => items.filter((item) => item.id !== id))
    toast('Reminder removed')
  }

  function closeForm() { setFormOpen(false); setEditingId(null); setForm(blankForm) }

  return (
    <main className="content-page">
      <div className="page-heading"><div><span className="eyebrow-label"><Bell size={15} /> GENTLE NUDGES</span><h1>Things coming up</h1><p>Important days and plans, all in one place.</p></div><button className="primary-button" type="button" onClick={() => { setForm(blankForm); setEditingId(null); setFormOpen(true) }}><CalendarPlus size={17} /> Add a reminder</button></div>
      {formOpen && <GlassPanel className="reminder-form-panel">
        <div className="form-heading"><div><strong>{editingId ? 'Change reminder' : 'New reminder'}</strong><p>Choose a date that feels right.</p></div><button className="icon-quiet" type="button" aria-label="Close reminder form" onClick={closeForm}><X size={19} /></button></div>
        <form className="reminder-form" onSubmit={saveReminder}>
          <label>What would you like to remember?<input required autoFocus maxLength={80} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="For example, family lunch" /></label>
          <div className="form-row"><label>Date<input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label><label>Time <span className="optional-label">(optional)</span><input type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} /></label></div>
          <label>Kind<select value={form.kind} onChange={(event) => setForm({ ...form, kind: event.target.value as Reminder['kind'] })}><option value="family">Family or friends</option><option value="health">Health appointment</option><option value="birthday">Birthday</option><option value="other">Something else</option></select></label>
          <div className="form-actions"><button className="quiet-button" type="button" onClick={closeForm}>Cancel</button><button className="primary-button" type="submit"><Check size={16} /> Save reminder</button></div>
        </form>
      </GlassPanel>}
      <GlassPanel className="reminders-page-panel"><div className="section-heading"><h2>Your reminders</h2><span>{reminders.length} {reminders.length === 1 ? 'reminder' : 'reminders'}</span></div>
        {reminders.length ? <div className="full-reminder-list">{reminders.map((reminder) => <ReminderItem key={reminder.id} reminder={reminder} onEdit={editReminder} onDelete={deleteReminder} />)}</div> : <div className="empty-state"><CalendarPlus size={23} /><strong>No reminders yet</strong><span>Add a day you would like to keep in mind.</span></div>}
      </GlassPanel>
      <p className="page-note">Reminders are saved in this browser for the demo. They are not sent to a server.</p>
    </main>
  )
}
