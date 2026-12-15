import { Cake, CalendarDays, HeartPulse, MoreHorizontal } from 'lucide-react'
import type { Reminder } from '../../types'

const icons = { family: CalendarDays, health: HeartPulse, birthday: Cake, other: CalendarDays }

export function ReminderItem({ reminder, compact = false, onEdit, onDelete }: {
  reminder: Reminder
  compact?: boolean
  onEdit?: (reminder: Reminder) => void
  onDelete?: (id: string) => void
}) {
  const Icon = icons[reminder.kind]
  const date = new Date(`${reminder.date}T12:00:00`)
  const formattedDate = new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short' }).format(date)
  return (
    <div className={`reminder-item ${compact ? 'is-compact' : ''}`}>
      <span className={`reminder-kind kind-${reminder.kind}`}><Icon size={compact ? 17 : 19} /></span>
      <div className="reminder-copy"><strong>{reminder.title}</strong><span>{formattedDate}{reminder.time ? ` · ${reminder.time}` : ''}</span></div>
      {!compact && (onEdit || onDelete) && <div className="reminder-actions">
        {onEdit && <button className="icon-quiet" type="button" aria-label={`Edit ${reminder.title}`} title="Edit reminder" onClick={() => onEdit(reminder)}><MoreHorizontal size={20} /></button>}
        {onDelete && <button className="text-action" type="button" onClick={() => onDelete(reminder.id)}>Remove</button>}
      </div>}
    </div>
  )
}
