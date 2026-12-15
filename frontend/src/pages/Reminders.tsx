import { useEffect, useState } from 'react'
import { Bell, CalendarPlus, Check, X } from 'lucide-react'
import { toast } from 'sonner'
import { ReminderItem } from '../components/reminders/ReminderItem'
import { GlassPanel } from '../components/shared/GlassPanel'
import type { Reminder } from '../types'
import { useAuth } from '../integrations/supabase/AuthContext'
import { remindersService } from '../integrations/supabase/services/reminders'
import type { ReminderRecord } from '../integrations/supabase/database.types'

const blankForm = { title: '', date: '', time: '', kind: 'family' as Reminder['kind'] }
function toReminder(row: ReminderRecord): Reminder { return { id: row.id, title: row.title, date: row.reminder_date, time: row.reminder_time?.slice(0, 5), kind: row.kind } }

export function Reminders() {
  const auth = useAuth()
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [loading, setLoading] = useState(auth.configured)
  const [form, setForm] = useState(blankForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  useEffect(() => {
    if (!auth.configured) { setReminders([]); setLoading(false); return }
    let cancelled = false
    setReminders([])
    setLoading(true)
    void remindersService.list().then((rows) => { if (!cancelled) setReminders(rows.map(toReminder)) }).catch((error: unknown) => { if (!cancelled) toast.error(error instanceof Error ? error.message : 'Reminders could not be loaded.') }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [auth.configured])
  async function saveReminder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!auth.configured) { toast.error('Connect Supabase before saving reminders.'); return }
    try {
      const input = { title: form.title.trim(), reminder_date: form.date, reminder_time: form.time || null, description: '', kind: form.kind, is_completed: false }
      if (editingId) { const row = await remindersService.update(editingId, input); setReminders((items) => items.map((item) => item.id === editingId ? toReminder(row) : item)); toast.success('Reminder updated') }
      else { const row = await remindersService.create(input); setReminders((items) => [...items, toReminder(row)].sort((a, b) => a.date.localeCompare(b.date))); toast.success('Reminder added') }
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Reminder could not be saved.'); return }
    setForm(blankForm); setEditingId(null); setFormOpen(false)
  }

  function editReminder(reminder: Reminder) {
    setForm({ title: reminder.title, date: reminder.date, time: reminder.time ?? '', kind: reminder.kind })
    setEditingId(reminder.id)
    setFormOpen(true)
  }

  async function deleteReminder(id: string) {
    try { await remindersService.remove(id) } catch (error) { toast.error(error instanceof Error ? error.message : 'Reminder could not be removed.'); return }
    setReminders((items) => items.filter((item) => item.id !== id))
    toast('Reminder removed')
  }

  function closeForm() { setFormOpen(false); setEditingId(null); setForm(blankForm) }

  return (
    <main className="content-page">
      <div className="page-heading"><div><span className="eyebrow-label"><Bell size={15} /> GENTLE NUDGES</span><h1>Things coming up</h1><p>Important days and plans, all in one place.</p></div><button className="primary-button" disabled={!auth.configured} title={auth.configured ? undefined : 'Connect Supabase to add reminders'} type="button" onClick={() => { setForm(blankForm); setEditingId(null); setFormOpen(true) }}><CalendarPlus size={17} /> Add a reminder</button></div>
      {formOpen && <GlassPanel className="reminder-form-panel">
        <div className="form-heading"><div><strong>{editingId ? 'Change reminder' : 'New reminder'}</strong><p>Choose a date that feels right.</p></div><button className="icon-quiet" type="button" aria-label="Close reminder form" onClick={closeForm}><X size={19} /></button></div>
        <form className="reminder-form" onSubmit={saveReminder}>
          <label>What would you like to remember?<input required autoFocus maxLength={80} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="For example, family lunch" /></label>
          <div className="form-row"><label>Date<input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label><label>Time <span className="optional-label">(optional)</span><input type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} /></label></div>
          <label>Kind<select value={form.kind} onChange={(event) => setForm({ ...form, kind: event.target.value as Reminder['kind'] })}><option value="family">Family or friends</option><option value="health">Health appointment</option><option value="birthday">Birthday</option><option value="other">Something else</option></select></label>
          <div className="form-actions"><button className="quiet-button" type="button" onClick={closeForm}>Cancel</button><button className="primary-button" type="submit"><Check size={16} /> Save reminder</button></div>
        </form>
      </GlassPanel>}
      <GlassPanel className="reminders-page-panel"><div className="section-heading"><h2>Your reminders</h2><span>{loading ? 'Loading…' : `${reminders.length} ${reminders.length === 1 ? 'reminder' : 'reminders'}`}</span></div>
        {loading ? <div className="empty-state" role="status">Loading your reminders…</div> : reminders.length ? <div className="full-reminder-list">{reminders.map((reminder) => <ReminderItem key={reminder.id} reminder={reminder} onEdit={editReminder} onDelete={deleteReminder} />)}</div> : <div className="empty-state"><CalendarPlus size={23} /><strong>No reminders yet</strong><span>Add a day you would like to keep in mind.</span></div>}
      </GlassPanel>
      <p className="page-note">{auth.configured ? 'Reminders are private to your account and shared between the management and glasses windows.' : 'Connect Supabase to load and manage your reminders.'}</p>
    </main>
  )
}
