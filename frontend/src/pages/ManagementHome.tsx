import { ArrowRight, BookOpen, CalendarDays, ExternalLink, Settings, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GlassPanel } from '../components/shared/GlassPanel'
import { useAuth } from '../integrations/supabase/AuthContext'

function openSmartGlasses() {
  const popup = window.open('/glasses', 'RecallSmartGlasses', 'popup=yes,width=1440,height=900')
  if (popup) popup.focus()
  else window.open('/glasses', '_blank', 'noopener,noreferrer')
}

export function ManagementHome() {
  const auth = useAuth()
  const sections = [
    { to: '/people', title: 'People', detail: 'Manage familiar people and their profile pictures.', icon: UsersRound },
    { to: '/memories', title: 'Memory history', detail: 'Review approved conversation notes.', icon: BookOpen },
    { to: '/reminders', title: 'Reminders', detail: 'Add, change, or remove important dates.', icon: CalendarDays },
    { to: '/settings', title: 'Preferences', detail: 'Adjust text, motion, and spoken prompts.', icon: Settings },
  ]
  return (
    <main className="content-page management-home">
      <div className="page-heading"><div><span className="eyebrow-label"><Settings size={15} /> RECALL WORKSPACE</span><h1>Management</h1><p>People, memories, and reminders are managed here.</p></div><span className="demo-tag">{auth.configured ? 'Private workspace' : 'Supabase required'}</span></div>
      <GlassPanel className="workspace-intro">
        <div className="workspace-copy"><span className="workspace-kicker">TWO CLEAR VIEWS</span><h2>Your Recall workspace</h2><p>Manage the information Recall can show. The separate Smart Glasses window is the simple, camera-centred view for the person wearing the glasses.</p><button className="primary-button" type="button" onClick={openSmartGlasses}><ExternalLink size={16} /> Open Smart Glasses window</button></div>
        <figure className="workspace-preview"><img src="/recall-smart-glasses-preview.png" alt="Reference concept for the Recall Smart Glasses living room HUD, showing Margaret's profile and reminders." /></figure>
      </GlassPanel>
      <div className="management-sections-heading"><h2>Manage Recall</h2><span>{auth.configured ? 'Changes are saved to your private account.' : 'Connect Supabase to load and save account data.'}</span></div>
      <div className="management-sections">{sections.map(({ to, title, detail, icon: Icon }) => <Link className="management-section-link" key={to} to={to}><GlassPanel as="div" className="management-section"><span className="management-section-icon"><Icon size={19} /></span><span className="management-section-copy"><strong>{title}</strong><small>{detail}</small></span><ArrowRight size={17} className="management-arrow" /></GlassPanel></Link>)}</div>
      <p className="page-note">Conversation processing is experimental and intended only for informed, consenting prototype participants. AI-suggested memories remain pending until reviewed.</p>
    </main>
  )
}
