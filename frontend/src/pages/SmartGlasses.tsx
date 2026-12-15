import { useEffect, useState } from 'react'
import { BatteryFull, Bell, Cake, CalendarDays, Camera, CameraOff, HeartPulse, Infinity as InfinityIcon, MapPin, MessageSquare, Mic, MicOff, UsersRound, Volume2 } from 'lucide-react'
import { demoPerson, getDemoReminders } from '../data/mockData'
import { useProfilePhoto } from '../hooks/useProfilePhoto'
import { useWebcam } from '../hooks/useWebcam'
import type { Reminder } from '../types'
import { WebcamView } from '../components/webcam/WebcamView'

export function SmartGlasses() {
  const camera = useWebcam()
  const [micEnabled, setMicEnabled] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const [reminders, setReminders] = useState(getDemoReminders)
  const { photoUrl } = useProfilePhoto(demoPerson.id)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const refreshReminders = (event: StorageEvent) => {
      if (event.key === 'recall-demo-reminders') setReminders(getDemoReminders())
    }
    window.addEventListener('storage', refreshReminders)
    return () => window.removeEventListener('storage', refreshReminders)
  }, [])

  const time = new Intl.DateTimeFormat('en-ZA', { hour: '2-digit', minute: '2-digit', hour12: false }).format(now)

  return (
    <main className="glasses-window">
      <WebcamView {...camera} onStart={() => void camera.startCamera()} showAction={false} />
      <div className="glasses-vignette" aria-hidden="true" />

      <header className="hud-brand"><InfinityIcon size={38} strokeWidth={1.7} /><span>Recall</span></header>
      <div className="hud-system" aria-label="Smart Glasses status">
        <span className={`hud-live ${camera.active ? 'is-live' : 'is-preview'}`}><i />{camera.active ? 'Live' : 'Preview'}</span>
        <span className="hud-separator" />
        <time>{time}</time>
        <span className="hud-separator" />
        <span className="hud-battery" aria-label="Demo battery 92 percent"><BatteryFull size={22} /> 92%</span>
      </div>

      <section className="hud-notifications" aria-label="Example reminders">
        <div className="hud-panel-heading"><Bell className="hud-bell" size={24} /><h2>Notifications</h2><span className="hud-count">{Math.min(reminders.length, 2)}</span></div>
        {reminders.slice(0, 2).map((reminder) => <HudReminder key={reminder.id} reminder={reminder} />)}
      </section>

      <section className="hud-person" aria-label="Example familiar person">
        <div className="hud-person-heading">
          <div className="hud-person-avatar" role="img" aria-label={photoUrl ? `${demoPerson.name} profile picture` : `${demoPerson.name} initials`}>
            {photoUrl ? <img src={photoUrl} alt="" /> : <span>{demoPerson.initials}</span>}
          </div>
          <div className="hud-person-name"><h1>{demoPerson.name}</h1><p><UsersRound size={22} /> {demoPerson.relationship}</p></div>
        </div>
        <div className="hud-divider" />
        <div className="hud-last-conversation"><MessageSquare size={26} /><div><strong>Last conversation:</strong><p>We talked about her garden and the upcoming family dinner.</p></div></div>
        <div className="hud-location"><MapPin size={25} /><span>Location: &nbsp;Living Room</span></div>
        <div className="hud-example-label">Example profile - No recognition running</div>
      </section>

      <div className="hud-subtitle" role="status" aria-live="polite">
        <Volume2 size={27} />
        <span className="subtitle-copy"><strong>Good afternoon, Margaret!</strong><small>Example subtitle - Speech-to-text is not connected</small></span>
      </div>

      <div className="hud-controls" aria-label="Smart Glasses controls">
        <button className={`hud-switch mic-switch ${micEnabled ? 'is-on' : ''}`} type="button" aria-label={micEnabled ? 'Turn listening mode off' : 'Turn listening mode on'} aria-pressed={micEnabled} title={micEnabled ? 'Listening mode on - Demo only, no audio captured' : 'Turn on listening mode - Demo only'} onClick={() => setMicEnabled((enabled) => !enabled)}>
          {micEnabled ? <Mic size={25} /> : <MicOff size={25} />}
        </button>
        <span className="hud-mic-state" aria-live="polite">{micEnabled ? 'Mic on - Demo only' : 'Mic muted'}</span>
        <button className={`hud-switch camera-switch ${camera.active ? 'is-on' : ''}`} type="button" aria-label={camera.active ? 'Turn camera off' : 'Turn camera on'} aria-pressed={camera.active} title={camera.active ? 'Turn camera off' : 'Turn camera on'} onClick={() => camera.active ? camera.stopCamera() : void camera.startCamera()}>
          {camera.active ? <Camera size={23} /> : <CameraOff size={23} />}
        </button>
      </div>
    </main>
  )
}

function HudReminder({ reminder }: { reminder: Reminder }) {
  const Icon = reminder.kind === 'birthday' ? Cake : reminder.kind === 'health' ? HeartPulse : CalendarDays
  const dueDate = new Date(`${reminder.date}T12:00:00`)
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  const difference = Math.round((dueDate.getTime() - today.getTime()) / 86_400_000)
  const dateLabel = difference === 0 ? 'Today' : difference === 1 ? 'Tomorrow' : difference > 1 ? `In ${difference} days` : new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short' }).format(dueDate)
  return <div className="hud-reminder"><span className="hud-reminder-icon blue-reminder"><Icon size={24} /></span><span><strong>{reminder.title}</strong><small>{dateLabel}{reminder.time ? ` - ${reminder.time}` : ''}</small></span></div>
}
