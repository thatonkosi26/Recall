import { useEffect, useRef, useState } from 'react'
import { BatteryFull, Bell, Cake, CalendarDays, Camera, CameraOff, HeartPulse, Infinity as InfinityIcon, MapPin, MessageSquare, UsersRound, Volume2 } from 'lucide-react'
import { useProfilePhoto } from '../hooks/useProfilePhoto'
import { useWebcam } from '../hooks/useWebcam'
import type { Reminder } from '../types'
import type { Person } from '../types'
import { WebcamView } from '../components/webcam/WebcamView'
import { useAuth } from '../integrations/supabase/AuthContext'
import { peopleService } from '../integrations/supabase/services/people'
import { conversationsService } from '../integrations/supabase/services/conversations'
import { remindersService } from '../integrations/supabase/services/reminders'
import { consentService } from '../integrations/supabase/services/consent'
import { faceReferenceService } from '../integrations/supabase/services/faceReferences'
import type { ConversationRecord, PersonRecord, ReminderRecord } from '../integrations/supabase/database.types'
import { toast } from 'sonner'
import { useRecognition } from '../recognition/RecognitionContext'
import { humanSimilarity, MATCH_CONFIG, rankEmbedding } from '../recognition/matching.js'
import { ConversationCapture } from '../components/conversations/ConversationCapture'

function toHudReminder(row: ReminderRecord): Reminder { return { id: row.id, title: row.title, date: row.reminder_date, time: row.reminder_time?.slice(0, 5), kind: row.kind } }
function fromDatabasePerson(row: PersonRecord) { return { id: row.id, name: row.full_name, relationship: row.relationship, lastConversation: row.description || 'No conversation summary yet.', lastInteraction: '', location: '', initials: row.full_name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() } }

type ScanReply = { id: number; faces?: { score: number; embedding?: number[]; width: number }[]; error?: string }
let scanId = 0
async function scanFace(video: HTMLVideoElement): Promise<number[]> {
  if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) throw new Error('Wait for the live camera image, then scan again.')
  const bitmap = await createImageBitmap(video)
  const worker = new Worker(new URL('../recognition/recognition.worker.ts', import.meta.url), { type: 'module' })
  try {
    const id = ++scanId
    const result = await new Promise<ScanReply>((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error('Face scan timed out. Try again with the face well lit and centred.')), 30_000)
      worker.onmessage = (event: MessageEvent<ScanReply>) => {
        if (event.data.id !== id) return
        window.clearTimeout(timeout)
        if (event.data.error) reject(new Error(event.data.error))
        else resolve(event.data)
      }
      worker.onerror = () => { window.clearTimeout(timeout); reject(new Error('Face recognition model could not start.')) }
      worker.postMessage({ id, bitmap }, [bitmap])
    })
    if (result.faces?.length !== 1) throw new Error(result.faces?.length ? 'Only one person should be visible during enrollment.' : 'No face found. Centre one well-lit face in the camera and try again.')
    const face = result.faces[0]
    if (!face.embedding || face.score < 0.8 || face.width < 80) throw new Error('The face scan was unclear. Move closer, face the camera, and improve the lighting.')
    return face.embedding
  } finally { worker.terminate() }
}

export function SmartGlasses() {
  const auth = useAuth()
  const recognition = useRecognition()
  const camera = useWebcam()
  const [now, setNow] = useState(() => new Date())
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [person, setPerson] = useState<Person | null>(null)
  const displayedPersonIdRef = useRef('')
  displayedPersonIdRef.current = person?.id ?? ''
  const [conversation, setConversation] = useState('')
  const [latestSummary, setLatestSummary] = useState<ConversationRecord | null>(null)
  const [dataLoaded, setDataLoaded] = useState(false)
  const [recognitionState, setRecognitionState] = useState<'idle' | 'searching' | 'recognized' | 'unknown' | 'ambiguous' | 'poor-quality' | 'dismissed' | 'error'>('idle')
  const [newPersonName, setNewPersonName] = useState('')
  const [scanConsented, setScanConsented] = useState(false)
  const [scanBusy, setScanBusy] = useState(false)
  const [faceScanActive, setFaceScanActive] = useState(false)
  const dismissedRef = useRef(false)
  const currentEmbeddingRef = useRef<number[] | null>(null)
  const peopleRef = useRef<PersonRecord[]>([])
  const conversationsRef = useRef<Awaited<ReturnType<typeof conversationsService.list>>>([])
  const winnerRef = useRef({ id: '', count: 0 })
  const samplesRef = useRef(recognition.samples)
  samplesRef.current = recognition.samples
  const { photoUrl } = useProfilePhoto(person?.id ?? '')

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!auth.configured) { setPerson(null); setConversation(''); setLatestSummary(null); setReminders([]); setDataLoaded(true); return }
    let cancelled = false
    const refresh = async () => {
      try {
        const [people, rows, reminderRows] = await Promise.all([peopleService.list(), conversationsService.list(), remindersService.list()])
        if (cancelled) return
        peopleRef.current = people
        conversationsRef.current = rows
        setLatestSummary(rows.find((row) => row.processing_status === 'completed' && row.summary) ?? null)
        setReminders(reminderRows.map(toHudReminder).filter((reminder) => new Date(`${reminder.date}T23:59:59`).getTime() >= Date.now()))
      } catch (error) { if (!cancelled) toast.error(error instanceof Error ? error.message : 'Glasses information could not be loaded.') }
      finally { if (!cancelled) setDataLoaded(true) }
    }
    setPerson(null); setConversation(''); setReminders([]); setDataLoaded(false)
    void refresh()
    window.addEventListener('focus', refresh)
    const refreshTimer = window.setInterval(refresh, 30_000)
    return () => { cancelled = true; window.removeEventListener('focus', refresh); window.clearInterval(refreshTimer) }
  }, [auth.configured])

  async function refreshConversationSummary() {
    const rows = await conversationsService.list()
    conversationsRef.current = rows
    setLatestSummary(rows.find((row) => row.processing_status === 'completed' && row.summary) ?? null)
    if (person) {
      const associated = rows.find((row) => row.person_id === person.id && row.processing_status === 'completed' && row.summary)
      setConversation(associated?.summary ?? person.lastConversation ?? 'No conversation summary yet.')
    }
  }

  useEffect(() => {
    recognition.request()
    const timer = window.setInterval(recognition.request, 1500)
    return () => window.clearInterval(timer)
  }, [recognition.request])

  useEffect(() => {
    if (!camera.active) { setRecognitionState('idle'); setPerson(null); setConversation(''); setNewPersonName(''); setScanConsented(false); winnerRef.current = { id: '', count: 0 }; dismissedRef.current = false; currentEmbeddingRef.current = null; return }
    const worker = new Worker(new URL('../recognition/recognition.worker.ts', import.meta.url), { type: 'module' })
    let busy = false; let seq = 0; let live = true
    worker.onmessage = (event: MessageEvent<{ id: number; faces?: { score: number; embedding?: number[]; width: number }[]; error?: string }>) => {
      if (!live || event.data.id !== seq) return
      busy = false
      if (event.data.error) { setRecognitionState('error'); setPerson(null); setConversation(''); return }
      const faces = event.data.faces ?? []
      if (faces.length > 1) {
        currentEmbeddingRef.current = null
        winnerRef.current = { id: '', count: 0 }; setPerson(null); setConversation('')
        if (!dismissedRef.current) setRecognitionState('ambiguous')
        return
      }
      const face = faces[0]
      if (!face) { winnerRef.current = { id: '', count: 0 }; dismissedRef.current = false; currentEmbeddingRef.current = null; setRecognitionState('idle'); setPerson(null); setConversation(''); return }
      if (dismissedRef.current) return
      if (!face.embedding || face.score < 0.8 || face.width < 80) { winnerRef.current = { id: '', count: 0 }; setRecognitionState('poor-quality'); setPerson(null); setConversation(''); return }
      currentEmbeddingRef.current = face.embedding
      const outcome = rankEmbedding(face.embedding, samplesRef.current, humanSimilarity)
      if (outcome.status === 'ambiguous') { winnerRef.current = { id: '', count: 0 }; setRecognitionState('ambiguous'); setPerson(null); setConversation(''); return }
      if (outcome.status !== 'candidate' || !outcome.personId) { winnerRef.current = { id: '', count: 0 }; setRecognitionState('unknown'); setPerson(null); setConversation(''); return }
      const current = winnerRef.current
      winnerRef.current = current.id === outcome.personId ? { id: current.id, count: current.count + 1 } : { id: outcome.personId, count: 1 }
      if (winnerRef.current.count < MATCH_CONFIG.stableFrames) { setRecognitionState('searching'); setPerson(null); setConversation(''); return }
      const record = peopleRef.current.find((item) => item.id === outcome.personId)
      if (!record) { setRecognitionState('unknown'); setPerson(null); setConversation(''); return }
      if (displayedPersonIdRef.current === record.id) { setRecognitionState('recognized'); return }
      setPerson(fromDatabasePerson(record))
      const latest = conversationsRef.current.find((row) => row.person_id === record.id && row.processing_status === 'completed' && row.summary)
      setConversation(latest?.summary ?? record.description ?? 'No conversation summary yet.')
      setRecognitionState('recognized')
    }
    const timer = window.setInterval(async () => {
      const video = camera.videoRef.current
      if (busy || !video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
      busy = true; seq += 1
      try { const bitmap = await createImageBitmap(video); if (!live) { bitmap.close(); busy = false; return }; worker.postMessage({ id: seq, bitmap }, [bitmap]) }
      catch { busy = false; setRecognitionState('error') }
    }, 1400)
    return () => { live = false; window.clearInterval(timer); worker.terminate() }
  }, [camera.active, camera.videoRef])

  const time = new Intl.DateTimeFormat('en-ZA', { hour: '2-digit', minute: '2-digit', hour12: false }).format(now)
  function dismissIdentity() {
    setPerson(null); setConversation(''); setNewPersonName(''); setScanConsented(false); setRecognitionState('dismissed'); dismissedRef.current = true
  }
  async function enrollFromLiveCamera() {
    const video = camera.videoRef.current
    const name = newPersonName.trim()
    if (!name || !scanConsented || !video || !camera.active) return
    setScanBusy(true)
    let createdPersonId = ''
    let consentId = ''
    try {
      const created = await peopleService.create({ full_name: name, relationship: '', description: '' })
      createdPersonId = created.id
      const consent = await consentService.record({ person_id: created.id, consent_type: 'identification', consent_status: 'granted', notes: 'Participant consent confirmed in the Smart Glasses live scan flow.' })
      consentId = consent.id
      setFaceScanActive(true)
      let embedding: number[]
      try { embedding = await scanFace(video) }
      finally { setFaceScanActive(false) }
      const existingMatch = rankEmbedding(embedding, samplesRef.current, humanSimilarity)
      if (existingMatch.status === 'ambiguous') throw new Error("I'm not sure who this is. Try again when one person is clearly in view.")
      if (existingMatch.status === 'candidate' && existingMatch.personId) {
        const existingPerson = peopleRef.current.find((item) => item.id === existingMatch.personId)
        if (existingPerson) {
          await consentService.withdraw(consentId); consentId = ''
          await peopleService.remove(created.id); createdPersonId = ''
          setPerson(fromDatabasePerson(existingPerson))
          const latest = conversationsRef.current.find((row) => row.person_id === existingPerson.id && row.processing_status === 'completed' && row.summary)
          setConversation(latest?.summary ?? existingPerson.description ?? 'No conversation summary yet.')
          setRecognitionState('recognized'); setNewPersonName(''); setScanConsented(false)
          toast.success(`${existingPerson.full_name} is already enrolled.`)
          return
        }
      }
      const sample = { personId: created.id, embedding }
      await faceReferenceService.save(sample)
      recognition.add(sample)
      peopleRef.current = [...peopleRef.current, created]
      setPerson(fromDatabasePerson(created)); setConversation(created.description || 'No conversation summary yet.')
      setNewPersonName(''); setScanConsented(false); setRecognitionState('recognized')
      toast.success(`${created.full_name} enrolled from the Smart Glasses camera.`)
    } catch (error) {
      if (consentId) { try { await consentService.withdraw(consentId) } catch { /* Continue cleanup for the uncompleted scan. */ } }
      if (createdPersonId) { try { await peopleService.remove(createdPersonId) } catch { /* Keep the original scan error visible. */ } }
      toast.error(error instanceof Error ? error.message : 'Face scan enrollment failed.')
    }
    finally { setScanBusy(false) }
  }

  return (
    <main className="glasses-window">
      <WebcamView {...camera} onStart={() => void camera.startCamera()} showAction={false} />
      <div className="glasses-vignette" aria-hidden="true" />
      {faceScanActive && <div className="face-scan-overlay" role="status" aria-live="polite" aria-label="Scanning face">
        <div className="face-scan-target" aria-hidden="true">
          <i className="face-scan-corner top-left" /><i className="face-scan-corner top-right" />
          <i className="face-scan-corner bottom-left" /><i className="face-scan-corner bottom-right" />
          <span className="face-scan-line" />
        </div>
        <span className="face-scan-caption"><i /> Scanning face…</span>
      </div>}

      <header className="hud-brand"><InfinityIcon size={38} strokeWidth={1.7} /><span>Recall</span></header>
      <div className="hud-system" aria-label="Smart Glasses status">
        <span className={`hud-live ${camera.active ? 'is-live' : 'is-preview'}`}><i />{camera.active ? 'Live' : 'Preview'}</span>
        <span className="hud-separator" />
        <time>{time}</time>
        <span className="hud-separator" />
        <span className="hud-battery" aria-label="Demo battery 92 percent"><BatteryFull size={22} /> 92%</span>
      </div>

      <section className="hud-notifications" aria-label="Your reminders">
        <div className="hud-panel-heading"><Bell className="hud-bell" size={24} /><h2>Notifications</h2><span className="hud-count">{Math.min(reminders.length, 2)}</span></div>
        {!dataLoaded ? <p className="hud-empty-message">Loading…</p> : reminders.length ? reminders.slice(0, 2).map((reminder) => <HudReminder key={reminder.id} reminder={reminder} />) : <p className="hud-empty-message">No reminders</p>}
      </section>

      <section className="hud-person" aria-label="Recognition and person information">
        {person ? <>
          <div className="hud-person-heading">
            <div className="hud-person-avatar" role="img" aria-label={photoUrl ? `${person.name} profile picture` : `${person.name} initials`}>
              {photoUrl ? <img src={photoUrl} alt="" /> : <span>{person.initials}</span>}
            </div>
            <div className="hud-person-name"><h1>{person.name}</h1><p><UsersRound size={22} /> {person.relationship || 'Relationship not added'}</p></div>
          </div>
          <div className="hud-divider" />
          <div className="hud-last-conversation"><MessageSquare size={26} /><div><strong>Last conversation:</strong><p>{conversation}</p></div></div>
          <div className="hud-location"><MapPin size={25} /><span>Location: &nbsp;{person.location || 'Not recorded'}</span></div>
          <div className="hud-example-label">Recognised</div>
        </> : <div className="hud-recognition-state" aria-live="polite">
          <strong>{recognitionState === 'unknown' ? recognition.samples.length === 0 ? 'No enrolled face scans are loaded in this session.' : "I don't recognise this person yet." : recognitionState === 'ambiguous' ? "I'm not sure who this is." : recognitionState === 'poor-quality' ? 'Move closer and improve the lighting.' : recognitionState === 'error' ? 'Recognition is unavailable right now.' : recognitionState === 'searching' ? 'Checking for an enrolled match…' : !dataLoaded ? 'Loading profiles…' : camera.active ? 'Looking for a face.' : 'Turn on the camera to begin.'}</strong>
          {(recognitionState === 'unknown' || recognitionState === 'ambiguous') && <div className="hud-recognition-actions">
            <small className="hud-consent-note">Ask for consent first.</small>
            <label className="hud-input-label">Name<input maxLength={120} value={newPersonName} onChange={(event) => setNewPersonName(event.target.value)} placeholder="Person’s name" /></label>
            <label className="hud-consent-check"><input type="checkbox" checked={scanConsented} onChange={(event) => setScanConsented(event.target.checked)} /> I confirm this person has agreed to be scanned.</label>
            <button className="hud-recognition-button" type="button" disabled={!newPersonName.trim() || !scanConsented || scanBusy} onClick={() => void enrollFromLiveCamera()}>{scanBusy ? 'Scanning…' : 'Scan and enrol'}</button>
            <button className="hud-recognition-button is-quiet" type="button" onClick={dismissIdentity}>Not now</button>
          </div>}
        </div>}
      </section>

      <div className={`hud-subtitle ${latestSummary ? 'has-summary' : ''}`} role="status" aria-live="polite">
        <Volume2 size={27} />
        <span className="subtitle-copy"><strong>{latestSummary ? 'Latest conversation · linked to your account' : person ? `Recognised: ${person.name}` : recognitionState === 'unknown' ? "I don't recognise this person yet." : recognitionState === 'ambiguous' ? "I'm not sure who this is." : 'Ready when you are'}</strong><small>{latestSummary ? latestSummary.summary : camera.active ? 'Experimental local face recognition' : 'Conversation processing prototype'}</small></span>
      </div>

      <ConversationCapture onProcessed={refreshConversationSummary} />

      <div className="hud-controls" aria-label="Smart Glasses controls">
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
