import { ExternalLink, Infinity as InfinityIcon, LogOut } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Navigation } from './Navigation'
import { useAuth } from '../../integrations/supabase/AuthContext'
import { toast } from 'sonner'

export function AppLayout() {
  const auth = useAuth()
  const location = useLocation()
  function openSmartGlasses() {
    const popup = window.open('/glasses', 'RecallSmartGlasses', 'popup=yes,width=1440,height=900')
    if (popup) popup.focus()
    else window.open('/glasses', '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="wordmark" to="/" aria-label="Recall home"><span className="wordmark-icon"><InfinityIcon size={28} /></span><span>Recall</span></Link>
        <Navigation />
        <div className="header-meta"><span className="demo-indicator management-mode"><span className="indicator-dot" /> {auth.configured ? 'Secure workspace' : 'Supabase setup needed'}</span><button className="glasses-window-button" type="button" onClick={openSmartGlasses}><ExternalLink size={16} /><span>Open Smart Glasses</span></button>{auth.user && <button className="glasses-window-button" type="button" onClick={() => void auth.signOut().catch(() => toast.error('Could not sign out.'))} aria-label="Sign out" title="Sign out"><LogOut size={16} /><span>Sign out</span></button>}</div>
      </header>
      <Outlet key={location.pathname} />
      <footer className="app-footer"><InfinityIcon size={14} /> Management stays here; the glasses simulation opens separately</footer>
    </div>
  )
}
