'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CATEGORIES } from '@/lib/categories'

export function RegisterForm() {
  const router = useRouter()
  const [f, setF] = useState({
    businessName: '', email: '', password: '', confirm: '',
    category: CATEGORIES[0], website: '', phone: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (f.password !== f.confirm) { setError('Passwords do not match.'); return }
    if (f.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setLoading(true)

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(f),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) {
      setError(data.error || 'Could not create account.')
      return
    }
    setDone(true)
  }

  if (done) {
    return (
      <div className="glass-card fade-up" style={{ width: '100%', maxWidth: 440, padding: '2.5rem', textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>✅</div>
        <h1 style={{ fontWeight: 900, fontSize: '1.6rem', color: '#2ca3ee', lineHeight: 1.15 }}>Account Submitted</h1>
        <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem', marginTop: '0.9rem', lineHeight: 1.6 }}>
          Thanks for registering. Your account is pending <strong style={{ color: '#e6fe00' }}>admin approval</strong>.
          Once approved, you can sign in and start uploading your coupons.
        </p>
        <Link href="/login" className="btn-primary" style={{ display: 'inline-block', marginTop: '1.5rem', textDecoration: 'none' }}>
          Go to Sign In
        </Link>
      </div>
    )
  }

  return (
    <div className="glass-card fade-up" style={{ width: '100%', maxWidth: 480, padding: '2.25rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <div className="badge-yellow" style={{ marginBottom: '0.9rem' }}>Super Saver Deals</div>
        <h1 style={{ fontWeight: 900, fontSize: '1.8rem', color: '#2ca3ee', lineHeight: 1.1 }}>
          Create Advertiser Account
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
          Sign up to upload your coupons and deals.
        </p>
      </div>

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <div>
          <label className="field-label">Business Name *</label>
          <input className="input-field" value={f.businessName} onChange={(e) => set('businessName', e.target.value)} required />
        </div>
        <div>
          <label className="field-label">Category *</label>
          <select className="input-field" value={f.category} onChange={(e) => set('category', e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Email *</label>
          <input className="input-field" type="email" value={f.email} onChange={(e) => set('email', e.target.value)} required autoComplete="email" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label className="field-label">Password *</label>
            <input className="input-field" type="password" value={f.password} onChange={(e) => set('password', e.target.value)} required />
          </div>
          <div>
            <label className="field-label">Confirm *</label>
            <input className="input-field" type="password" value={f.confirm} onChange={(e) => set('confirm', e.target.value)} required />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label className="field-label">Website</label>
            <input className="input-field" value={f.website} onChange={(e) => set('website', e.target.value)} placeholder="https://" />
          </div>
          <div>
            <label className="field-label">Phone</label>
            <input className="input-field" value={f.phone} onChange={(e) => set('phone', e.target.value)} />
          </div>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: '0.25rem' }}>
          {loading ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginTop: '1.25rem', textAlign: 'center' }}>
        Already have an account?{' '}
        <Link href="/login" style={{ color: '#2ca3ee', fontWeight: 600 }}>Sign in</Link>
      </p>
    </div>
  )
}