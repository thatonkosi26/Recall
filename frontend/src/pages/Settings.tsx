import { useEffect, useState } from 'react'
import { Settings as SettingsIcon, ShieldCheck, Type, Volume2, Waves } from 'lucide-react'
import { GlassPanel } from '../components/shared/GlassPanel'

function savedBoolean(key: string, fallback = false) {
  return localStorage.getItem(key) === null ? fallback : localStorage.getItem(key) === 'true'
}

export function Settings() {
  const [largeText, setLargeText] = useState(() => savedBoolean('recall-large-text'))
  const [reducedMotion, setReducedMotion] = useState(() => savedBoolean('recall-reduced-motion'))
  const [spokenPrompts, setSpokenPrompts] = useState(() => savedBoolean('recall-spoken-prompts'))

  useEffect(() => { document.documentElement.classList.toggle('large-text', largeText); localStorage.setItem('recall-large-text', String(largeText)) }, [largeText])
  useEffect(() => { document.documentElement.classList.toggle('reduce-motion', reducedMotion); localStorage.setItem('recall-reduced-motion', String(reducedMotion)) }, [reducedMotion])
  useEffect(() => { localStorage.setItem('recall-spoken-prompts', String(spokenPrompts)) }, [spokenPrompts])

  return (
    <main className="content-page settings-page">
      <div className="page-heading"><div><span className="eyebrow-label"><SettingsIcon size={15} /> MAKE IT YOURS</span><h1>Settings</h1><p>A few ways to make Recall feel comfortable.</p></div><span className="demo-tag">This device</span></div>
      <GlassPanel className="settings-panel"><h2 className="settings-group-title">Comfort and access</h2>
        <SettingRow icon={<Type size={19} />} title="Larger text" detail="Make words easier to read." checked={largeText} onChange={setLargeText} />
        <SettingRow icon={<Waves size={19} />} title="Reduce movement" detail="Use fewer animations and transitions." checked={reducedMotion} onChange={setReducedMotion} />
        <SettingRow icon={<Volume2 size={19} />} title="Spoken prompts" detail="Remember that you prefer spoken greetings." checked={spokenPrompts} onChange={setSpokenPrompts} />
      </GlassPanel>
      <GlassPanel className="settings-privacy"><span className="privacy-icon"><ShieldCheck size={19} /></span><div><strong>Your privacy matters</strong><p>The camera preview stays in your browser. This demo does not record, identify people, or send data to a server.</p></div></GlassPanel>
      <p className="page-note">Your display preferences are saved only in this browser.</p>
    </main>
  )
}

function SettingRow({ icon, title, detail, checked, onChange }: { icon: React.ReactNode; title: string; detail: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="setting-row"><span className="setting-icon">{icon}</span><span className="setting-copy"><strong>{title}</strong><small>{detail}</small></span><input className="switch-input" type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} aria-label={title} /></label>
}
