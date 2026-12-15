import { BookOpen, CalendarDays, LayoutDashboard, Settings, UsersRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/people', label: 'People', icon: UsersRound },
  { to: '/memories', label: 'Memories', icon: BookOpen },
  { to: '/reminders', label: 'Reminders', icon: CalendarDays },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Navigation() {
  return (
    <nav className="main-nav" aria-label="Main navigation">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} aria-label={label} className={({ isActive }) => `nav-link ${isActive ? 'is-current' : ''}`}>
          <Icon size={18} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
