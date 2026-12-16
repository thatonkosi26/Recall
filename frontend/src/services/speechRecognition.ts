type SpeechAlternativeLike = { transcript: string }
type SpeechResultLike = { isFinal: boolean; 0: SpeechAlternativeLike }
type SpeechEventLike = { resultIndex: number; results: ArrayLike<SpeechResultLike> }
type SpeechErrorLike = { error: string; message?: string }
interface RecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: SpeechEventLike) => void) | null
  onstart: (() => void) | null
  onerror: ((event: SpeechErrorLike) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type RecognitionConstructor = new () => RecognitionLike

function getConstructor(): RecognitionConstructor | undefined {
  const host = window as Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }
  return host.SpeechRecognition ?? host.webkitSpeechRecognition
}

/** Replaceable browser speech adapter. Transcript is only held by this object and its caller. */
export class BrowserSpeechRecognition {
  private recognition: RecognitionLike | null = null
  private finalTranscript = ''
  private capturing = false
  private pendingStop: (() => void) | null = null

  static isSupported() { return typeof window !== 'undefined' && Boolean(getConstructor()) }

  start(onTranscript: (transcript: string) => void, onError: (message: string) => void, onStarted: () => void) {
    const Constructor = getConstructor()
    if (!Constructor) throw new Error('Speech recognition is not supported in this browser. Try a current desktop version of Chrome or Edge.')
    this.finalTranscript = ''
    this.capturing = true
    const recognition = new Constructor()
    this.recognition = recognition
    recognition.onstart = onStarted
    recognition.lang = 'en-ZA'
    recognition.continuous = true
    recognition.interimResults = true
    recognition.onresult = (event) => {
      let interim = ''
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index]
        if (!result?.[0]?.transcript) continue
        if (result.isFinal) this.finalTranscript += `${this.finalTranscript ? ' ' : ''}${result[0].transcript.trim()}`
        else interim += result[0].transcript
      }
      onTranscript([this.finalTranscript, interim.trim()].filter(Boolean).join(' ').trim())
    }
    recognition.onerror = (event) => {
      if (event.error === 'no-speech') return
      const messages: Record<string, string> = {
        'not-allowed': 'Microphone permission was denied. Allow microphone access in your browser and retry.',
        'service-not-allowed': 'The browser speech service is unavailable. Check browser speech-service settings.',
        network: 'The browser speech service reported a network error. Your transcript so far is available to retry.',
        'audio-capture': 'No working microphone was found. Connect a microphone and retry.',
        aborted: 'Speech recognition was interrupted.',
      }
      this.capturing = false
      onError(messages[event.error] ?? event.message ?? 'Speech recognition failed. Your transcript so far is available to retry.')
    }
    recognition.onend = () => {
      if (this.capturing) {
        try { recognition.start() } catch { /* A provider may still be closing its prior recognition request. */ }
      } else {
        this.pendingStop?.()
        this.pendingStop = null
      }
    }
    try { recognition.start() } catch (error) { this.capturing = false; this.recognition = null; throw error }
  }

  stop() {
    if (!this.recognition) return Promise.resolve(this.finalTranscript.trim())
    this.capturing = false
    return new Promise<string>((resolve) => {
      this.pendingStop = () => { resolve(this.finalTranscript.trim()); this.recognition = null }
      try { this.recognition?.stop() } catch { this.pendingStop(); this.recognition = null }
    })
  }

  cancel() {
    this.capturing = false
    this.pendingStop = null
    try { this.recognition?.abort() } catch { /* Recognition may already have stopped. */ }
    this.recognition = null
    this.finalTranscript = ''
  }

  snapshot() { return this.finalTranscript.trim() }
}
