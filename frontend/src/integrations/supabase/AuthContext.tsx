import { createContext, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from './client'

interface AuthValue { configured: boolean; loading: boolean; user: User | null; signOut: () => Promise<void> }
const AuthContext = createContext<AuthValue>({ configured: false, loading: false, user: null, signOut: async () => {} })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(Boolean(supabase))
  useEffect(() => {
    if (!supabase) return
    let alive = true
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return
      if (error) console.error('Could not restore Supabase session:', error.message)
      setSession(data.session)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => { setSession(nextSession); setLoading(false) })
    return () => { alive = false; subscription.unsubscribe() }
  }, [])
  const value = useMemo<AuthValue>(() => ({
    configured: Boolean(supabase), loading, user: session?.user ?? null,
    signOut: async () => { if (!supabase) return; const { error } = await supabase.auth.signOut(); if (error) throw error },
  }), [loading, session])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() { return useContext(AuthContext) }

export function RequireAuth({ children }: { children: ReactNode }) {
  const auth = useAuth()
  if (!auth.configured || auth.loading || auth.user) return auth.loading ? <div className="auth-loading" role="status">Restoring your secure session…</div> : <>{children}</>
  return <AuthScreen />
}

function AuthScreen() {
  const [register, setRegister] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!supabase) return
    setBusy(true); setMessage('')
    const result = register
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName.trim() } } })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (result.error) { setMessage(result.error.message); return }
    if (register && !result.data.session) setMessage('Check your email to confirm your account, then sign in.')
  }
  return <main className="auth-screen"><section className="auth-card"><div className="auth-brand">∞ <span>Recall</span></div><h1>{register ? 'Create your account' : 'Welcome back'}</h1><p>Sign in to manage your private Recall information.</p>
    <form onSubmit={(event) => void submit(event)}>{register && <label>Your name<input autoComplete="name" required maxLength={120} value={fullName} onChange={(event) => setFullName(event.target.value)} /></label>}<label>Email address<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Password<input type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label><button className="primary-button" disabled={busy} type="submit">{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button></form>
    {message && <p className="auth-message" role="status">{message}</p>}<button className="auth-toggle" type="button" onClick={() => { setRegister(!register); setMessage('') }}>{register ? 'Already have an account? Sign in' : 'New to Recall? Create an account'}</button></section></main>
}
