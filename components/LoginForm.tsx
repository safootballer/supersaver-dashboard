'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export function LoginForm() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await signIn('credentials', { username, password, redirect: false })
    setLoading(false)
    if (res?.error) {
      setError('Incorrect email/username or password.')
      return
    }
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="glass-card fade-up" style={{ width: '100%', maxWidth: 400, padding: '2.25rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <div className="badge-yellow" style={{ marginBottom: '0.9rem' }}>Super Saver Deals</div>
        <h1 style={{ fontWeight: 900, fontSize: '1.9rem', color: '#2ca3ee', lineHeight: 1.1 }}>
          Advertiser Login
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
          Sign in to upload and manage your coupons.
        </p>
      </div>

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label className="field-label">Email or Username</label>
          <input className="input-field" value={username} onChange={(e) => setUsername(e.target.value)}
            placeholder="you@business.com" autoComplete="username" required />
        </div>
        <div>
          <label className="field-label">Password</label>
          <input className="input-field" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••" autoComplete="current-password" required />
        </div>
        {error && <div className="alert-error">{error}</div>}
        <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: '0.25rem' }}>
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem', marginTop: '1.5rem', textAlign: 'center' }}>
        Don’t have an account?{' '}
        <Link href="/register" style={{ color: '#2ca3ee', fontWeight: 600 }}>Register here</Link>
      </p>
    </div>
  )
}