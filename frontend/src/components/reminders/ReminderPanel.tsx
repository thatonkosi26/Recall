import { ArrowRight, Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Reminder } from '../../types'
import { GlassPanel } from '../shared/GlassPanel'
import { ReminderItem } from './ReminderItem'

export function ReminderPanel({ reminders }: { reminders: Reminder[] }) {
  return (
    <GlassPanel className="reminder-panel">
      <div className="panel-title-row"><div className="panel-title-icon"><Bell size={18} /></div><h2>Coming up</h2><span className="count-pill">{reminders.length}</span></div>
      <div className="reminder-list compact-list">{reminders.slice(0, 3).map((reminder) => <ReminderItem key={reminder.id} reminder={reminder} compact />)}</div>
      <Link className="panel-link" to="/reminders">See all reminders <ArrowRight size={15} /></Link>
    </GlassPanel>
  )
}
