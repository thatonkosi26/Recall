import { useEffect, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Mic, RotateCcw, Square, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { conversationsService } from '../../integrations/supabase/services/conversations'
import { supabase } from '../../integrations/supabase/client'
import { BrowserSpeechRecognition } from '../../services/speechRecognition'
import type { ConversationStatus } from '../../integrations/supabase/database.types'

type SessionState = ConversationStatus | 'awaiting_permission' | 'stopping' | 'transcribing' | 'saving'
const labels: Record<SessionState, string> = {
  pending: 'Ready', awaiting_permission: 'Requesting microphone permission', listening: 'Listening', stopping: 'Stopping',
  transcribing: 'Finalizing speech recognition', processing: 'Analyzing with Gemini', saving: 'Saving summary and candidate memories',
  completed: 'Conversation saved', failed: 'Processing failed · transcript kept temporarily', cancelled: 'Cancelled',
}

export function ConversationCapture({ onProcessed }: { onProcessed?: () => void | Promise<void> }) {
  const [state, setState] = useState<SessionState>('pending')
  const [consent, setConsent] = useState(false)
  const [duration, setDuration] = useState(0)
  const [wordCount, setWordCount] = useState(0)
  const [error, setError] = useState('')
  const [savedCount, setSavedCount] = useState<number | null>(null)
  const [meaningfulResult, setMeaningfulResult] = useState<boolean | null>(null)
  const [supported, setSupported] = useState(true)
  const speechRef = useRef<BrowserSpeechRecognition | null>(null)
  const transcriptRef = useRef('')
  const conversationIdRef = useRef('')
  const startedAtRef = useRef('')
  const stateRef = useRef<SessionState>('pending')
  const retryingRecognitionRef = useRef(false)
  const cancelRequestedRef = useRef(false)
  stateRef.current = state

  useEffect(() => { setSupported(BrowserSpeechRecognition.isSupported()) }, [])
  useEffect(() => {
    if (state !== 'listening') return
    const timer = window.setInterval(() => setDuration(Math.floor((Date.now() - new Date(startedAtRef.current).getTime()) / 1000)), 1000)
    return () => window.clearInterval(timer)
  }, [state])

  const active = state === 'awaiting_permission' || state === 'listening' || state === 'stopping' || state === 'transcribing' || state === 'processing' || state === 'saving'
  const minutes = String(Math.floor(duration / 60)).padStart(2, '0')
  const seconds = String(duration % 60).padStart(2, '0')

  function acceptTranscript(value: string) {
    transcriptRef.current = value
    setWordCount(value.trim() ? value.trim().split(/\s+/).length : 0)
  }

  async function start() {
    if (!supabase) { setError('Connect Supabase before starting a session.'); return }
    if (!consent) return
    cancelRequestedRef.current = false
    setError(''); setSavedCount(null); setMeaningfulResult(null); setDuration(0); setWordCount(0); acceptTranscript('')
    const speech = new BrowserSpeechRecognition()
    speechRef.current = speech
    try {
      // Start synchronously from the button gesture so browser permission prompts are reliable.
      setState('awaiting_permission')
      speech.start(acceptTranscript, (message) => { setError(message); setState('failed'); if (conversationIdRef.current) void conversationsService.fail(conversationIdRef.current) }, () => setState('listening'))
      const session = await conversationsService.start(true)
      conversationIdRef.current = session.id
      startedAtRef.current = session.started_at
      if (cancelRequestedRef.current) {
        await conversationsService.cancel(session.id)
        conversationIdRef.current = ''
        return
      }
      if (stateRef.current === 'failed') await conversationsService.fail(session.id)
    } catch (cause) {
      speech.cancel(); speechRef.current = null
      setState('failed')
      const message = cause instanceof Error ? cause.message : 'A conversation session could not start.'
      setError(message)
      toast.error(message)
    }
  }

  async function processTranscript(transcript: string) {
    const id = conversationIdRef.current
    if (!id) { setError('The conversation session was not saved. Discard this transcript and start again.'); setState('failed'); return }
    if (transcript.trim().length < 8) {
      setError('No usable speech was recognized. You can retry recognition or discard this session.')
      try { await conversationsService.fail(id) } catch { /* Keep the local failure visible even if status update is unavailable. */ }
      setState('failed'); return
    }
    try {
      setState('processing')
      let result: { status: string; meaningful?: boolean; candidateMemoryCount?: number }
      if (retryingRecognitionRef.current) {
        result = await conversationsService.retry(id, transcript)
        retryingRecognitionRef.current = false
      } else {
        await conversationsService.markProcessing(id, startedAtRef.current)
        if (cancelRequestedRef.current) return
        result = await conversationsService.process(id, transcript)
      }
      if (cancelRequestedRef.current) return
      setState('saving')
      setSavedCount(result.candidateMemoryCount ?? 0)
      setMeaningfulResult(result.meaningful ?? true)
      setState('completed')
      acceptTranscript('')
      speechRef.current = null
      try { await onProcessed?.() } catch { /* The conversation is already saved; the HUD can refresh on its next data refresh. */ }
      toast.success('Conversation summary and candidate memories saved.')
    } catch (cause) {
      if (cancelRequestedRef.current) return
      const message = cause instanceof Error ? cause.message : 'Conversation processing failed. The transcript is available for retry.'
      setError(message)
      setState('failed')
      try { await conversationsService.fail(id) } catch { /* Failure state is retained in this view. */ }
    }
  }

  async function stop() {
    setState('stopping')
    const speech = speechRef.current
    if (!speech) { setError('Speech recognition stopped unexpectedly. Retry or discard.'); setState('failed'); return }
    setState('transcribing')
    const transcript = await speech.stop()
    acceptTranscript(transcript || transcriptRef.current)
    await processTranscript(transcript || transcriptRef.current)
  }

  async function retry() {
    const id = conversationIdRef.current
    const transcript = transcriptRef.current.trim()
    if (!id || !transcript) { setError('No temporary transcript is available. Start a new session.'); return }
    try {
      setError(''); setState('processing')
      const result = await conversationsService.retry(id, transcript)
      if (cancelRequestedRef.current) return
      setSavedCount(result.candidateMemoryCount ?? 0)
      setMeaningfulResult(result.meaningful ?? true)
      setState('completed'); acceptTranscript(''); speechRef.current = null
      try { await onProcessed?.() } catch { /* The conversation is already saved; the HUD can refresh on its next data refresh. */ }
      toast.success('Conversation summary and candidate memories saved.')
    } catch (cause) {
      if (cancelRequestedRef.current) return
      const message = cause instanceof Error ? cause.message : 'Retry failed. Your temporary transcript is still available.'
      setError(message); setState('failed')
    }
  }

  async function cancel() {
    cancelRequestedRef.current = true
    speechRef.current?.cancel(); speechRef.current = null
    const id = conversationIdRef.current
    acceptTranscript(''); conversationIdRef.current = ''; setError(''); setState('cancelled')
    if (id) {
      try { await conversationsService.cancel(id) } catch (cause) { toast.error(cause instanceof Error ? cause.message : 'Session data could not be deleted.') }
    }
    setDuration(0); setWordCount(0); setConsent(false)
  }

  function reset() {
    conversationIdRef.current = ''; startedAtRef.current = ''; acceptTranscript('')
    retryingRecognitionRef.current = false
    setError(''); setSavedCount(null); setMeaningfulResult(null); setDuration(0); setWordCount(0); setConsent(false); setState('pending')
  }

  return <section className={`conversation-capture ${state === 'listening' ? 'is-listening' : ''}`} aria-label="Conversation capture">
    <div className="capture-status" role="status" aria-live="polite">
      <span className={`capture-status-dot ${state === 'listening' ? 'is-live' : ''}`} />
      <strong>{labels[state]}</strong>
      {state === 'listening' && <span className="capture-duration">{minutes}:{seconds}</span>}
      {state === 'listening' && <span className="capture-words">{wordCount} temporary words</span>}
    </div>
    {!active && state !== 'completed' && state !== 'failed' && <>
      {!supported && <p className="capture-error">This browser does not support speech recognition. Try desktop Chrome or Edge.</p>}
      <p className="capture-disclosure">Prototype only. Browser speech recognition may send audio to its speech service. Recall does not save audio or the full transcript.</p>
      <label className="capture-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /> Everyone present has been informed that audio may be sent to a browser speech service and that the transcript will be analyzed by Gemini, and has agreed to this test session.</label>
      <button className="capture-button" type="button" disabled={!supported || !consent || !supabase} onClick={() => void start()}><Mic size={16} /> Start conversation</button>
      {!supabase && <small className="capture-error">Supabase is not configured.</small>}
    </>}
    {active && <div className="capture-actions">
      {state === 'listening' && <button className="capture-button" type="button" onClick={() => void stop()}><Square size={15} /> Stop and process</button>}
      {state === 'awaiting_permission' && <span className="capture-note">Approve microphone permission in the browser prompt.</span>}
      <button className="capture-button is-quiet" type="button" onClick={() => void cancel()}><Trash2 size={15} /> Cancel and discard</button>
    </div>}
    {state === 'completed' && <div className="capture-result"><CheckCircle2 size={16} /><span>{meaningfulResult === false ? 'No meaningful information to remember was found.' : `${savedCount ?? 0} candidate memories saved. Review them in Memories.`}</span><button type="button" onClick={reset}>New session</button></div>}
    {state === 'failed' && <div className="capture-recovery"><p className="capture-error"><AlertCircle size={15} /> {error || 'Processing failed. Temporary transcript retained for retry.'}</p>
      <button className="capture-button" type="button" disabled={!transcriptRef.current.trim()} onClick={() => void retry()}><RotateCcw size={15} /> Retry processing</button>
      {speechRef.current && <button className="capture-button is-quiet" type="button" onClick={() => { speechRef.current?.cancel(); speechRef.current = new BrowserSpeechRecognition(); retryingRecognitionRef.current = true; try { setError(''); setState('awaiting_permission'); speechRef.current.start(acceptTranscript, (message) => { setError(message); setState('failed'); if (conversationIdRef.current) void conversationsService.fail(conversationIdRef.current) }, () => setState('listening')) } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not resume recognition.') } }}>Retry microphone</button>}
      <button className="capture-button is-quiet" type="button" onClick={() => void cancel()}><Trash2 size={15} /> Discard transcript</button>
    </div>}
    {error && active && <p className="capture-error"><AlertCircle size={15} /> {error}</p>}
  </section>
}
