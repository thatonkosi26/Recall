import { BookOpen, CalendarDays, LayoutDashboard, Settings, UsersRound } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/people', label: 'People', icon: UsersRound },
  { to: '/memories', label: 'Memories', icon: BookOpen },
  { to: '/reminders', label: 'Reminders', icon: CalendarDays },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Navigation() {
  const { pathname } = useLocation()
  return (
    <nav className="main-nav" aria-label="Main navigation">
      {links.map(({ to, label, icon: Icon, end }) => (
        <a key={to} href={to} aria-label={label} aria-current={(end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)) ? 'page' : undefined} className={`nav-link ${(end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)) ? 'is-current' : ''}`}>
          <Icon size={18} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span>
        </a>
      ))}
    </nav>
  )
}
