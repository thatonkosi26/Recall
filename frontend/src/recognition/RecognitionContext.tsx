import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../integrations/supabase/AuthContext'
import { faceReferenceService } from '../integrations/supabase/services/faceReferences'
import { toast } from 'sonner'
import type { Sample } from './matching.js'

type Message = { sender: string; type: 'request' } | { sender: string; type: 'samples'; samples: Sample[] } | { sender: string; type: 'remove'; personId: string }
type Value = { samples: Sample[]; add: (sample: Sample) => void; remove: (personId: string) => Promise<void>; request: () => void }
const Context = createContext<Value>({ samples: [], add: () => {}, remove: async () => {}, request: () => {} })

function mergeSamples(current: Sample[], incoming: Sample[], removed: Set<string>) {
  const merged = new Map(incoming.filter((sample) => !removed.has(sample.personId)).map((sample) => [sample.personId, sample]))
  for (const sample of current) if (!removed.has(sample.personId)) merged.set(sample.personId, sample)
  return [...merged.values()]
}

export function RecognitionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [samples, setSamples] = useState<Sample[]>([])
  const samplesRef = useRef(samples)
  samplesRef.current = samples
  const id = useRef(crypto.randomUUID())
  const channel = useRef<BroadcastChannel | null>(null)
  const removed = useRef(new Set<string>())
  useEffect(() => {
    setSamples([]); removed.current.clear()
    if (!user) return
    const bus = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(`recall-face-session-v1:${user.id}`)
    channel.current = bus
    if (bus) {
      bus.onmessage = (event: MessageEvent<Message>) => {
        const message = event.data
        if (message.sender === id.current) return
        if (message.type === 'request' && samplesRef.current.length) bus.postMessage({ type: 'samples', sender: id.current, samples: samplesRef.current })
        if (message.type === 'samples') setSamples((current) => mergeSamples(current, message.samples, removed.current))
        if (message.type === 'remove') {
          removed.current.add(message.personId)
          setSamples((current) => current.filter((sample) => sample.personId !== message.personId))
        }
      }
      bus.postMessage({ type: 'request', sender: id.current })
    }
    let active = true
    void faceReferenceService.list().then((stored) => {
      if (!active) return
      setSamples((current) => {
        const next = mergeSamples(current, stored, removed.current)
        bus?.postMessage({ type: 'samples', sender: id.current, samples: next })
        return next
      })
    }).catch((error: unknown) => {
      if (active) toast.error(error instanceof Error ? `Saved face references could not be loaded: ${error.message}` : 'Saved face references could not be loaded.')
    })
    return () => { active = false; channel.current = null; bus?.close() }
  }, [user?.id])
  const add = useCallback((sample: Sample) => setSamples((current) => {
    removed.current.delete(sample.personId)
    const next = [...current.filter((item) => item.personId !== sample.personId), sample]
    channel.current?.postMessage({ type: 'samples', sender: id.current, samples: next })
    return next
  }), [])
  const remove = useCallback(async (personId: string) => {
    await faceReferenceService.remove(personId)
    removed.current.add(personId)
    setSamples((current) => current.filter((sample) => sample.personId !== personId))
    channel.current?.postMessage({ type: 'remove', sender: id.current, personId })
  }, [])
  const request = useCallback(() => channel.current?.postMessage({ type: 'request', sender: id.current }), [])
  const value = useMemo(() => ({ samples, add, remove, request }), [samples, add, remove, request])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useRecognition() { return useContext(Context) }
