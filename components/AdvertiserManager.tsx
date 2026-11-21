'use client'
import { useState, useEffect, useCallback } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { CATEGORIES } from '@/lib/categories'

type Advertiser = {
  id: number
  businessName: string
  email: string
  category: string
  website: string | null
  phone: string | null
  isActive: boolean
  createdBy: string | null
  createdAt: string
  _count: { coupons: number }
}

const empty = { businessName: '', email: '', password: '', category: CATEGORIES[0], website: '', phone: '' }

export function AdvertiserManager() {
  const router = useRouter()
  const [list, setList] = useState<Advertiser[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ ...empty })
  const [creating, setCreating] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [showForm, setShowForm] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/advertisers', { cache: 'no-store' })
    const data = await res.json()
    setList(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function create(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true); setMsg(null)
    const res = await fetch('/api/advertisers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setCreating(false)
    if (!res.ok) { setMsg({ type: 'error', text: data.error || 'Failed to create account' }); return }
    setMsg({ type: 'success', text: `Account created for ${data.businessName}.` })
    setForm({ ...empty }); setShowForm(false)
    load()
  }

  async function loginAs(id: number) {
    const res = await fetch('/api/impersonate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ advertiserId: id }),
    })
    const data = await res.json()
    if (!res.ok) { setMsg({ type: 'error', text: data.error || 'Failed' }); return }
    const signRes = await signIn('impersonate', { token: data.token, redirect: false })
    if (signRes?.error) { setMsg({ type: 'error', text: 'Could not log in as advertiser' }); return }
    router.push('/dashboard')
    router.refresh()
  }

  async function resetPassword(a: Advertiser) {
    const pw = prompt(`New password for ${a.businessName}:`)
    if (!pw) return
    await fetch(`/api/advertisers/${a.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pw }),
    })
    setMsg({ type: 'success', text: `Password reset for ${a.businessName}.` })
  }

  async function toggleActive(a: Advertiser) {
    await fetch(`/api/advertisers/${a.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !a.isActive }),
    })
    load()
  }

  async function remove(a: Advertiser) {
    if (!confirm(`Delete ${a.businessName}? This removes the account and all ${a._count.coupons} of their coupons.`)) return
    await fetch(`/api/advertisers/${a.id}`, { method: 'DELETE' })
    load()
  }

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <div className="fade-up" style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontWeight: 900, fontSize: '2.1rem', color: '#2ca3ee' }}>Advertisers</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '0.3rem', fontSize: '0.88rem' }}>
            Create advertiser accounts and manage their access.
          </p>
        </div>
        <button className="btn-yellow" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Close' : '+ New Advertiser'}
        </button>
      </div>

      {msg && <div className={`alert-${msg.type === 'success' ? 'success' : 'error'}`} style={{ marginTop: '1rem' }}>{msg.text}</div>}

      {/* Create form */}
      {showForm && (
        <form onSubmit={create} className="glass-card" style={{ padding: '1.5rem', marginTop: '1.25rem' }}>
          <h2 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#fff', marginBottom: '1rem' }}>New Advertiser Account</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="field-label">Business Name *</label>
              <input className="input-field" value={form.businessName} onChange={(e) => set('businessName', e.target.value)} required />
            </div>
            <div>
              <label className="field-label">Category *</label>
              <select className="input-field" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Login Email *</label>
              <input className="input-field" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required />
            </div>
            <div>
              <label className="field-label">Password *</label>
              <input className="input-field" value={form.password} onChange={(e) => set('password', e.target.value)} required />
            </div>
            <div>
              <label className="field-label">Website (optional)</label>
              <input className="input-field" value={form.website} onChange={(e) => set('website', e.target.value)} placeholder="https://" />
            </div>
            <div>
              <label className="field-label">Phone (optional)</label>
              <input className="input-field" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
            </div>
          </div>
          <button className="btn-primary" type="submit" disabled={creating} style={{ marginTop: '1.25rem' }}>
            {creating ? 'Creating…' : 'Create Account'}
          </button>
        </form>
      )}

      {/* List */}
      <div className="glass-card" style={{ marginTop: '1.5rem', overflow: 'hidden' }}>
        {loading ? (
          <p style={{ color: 'rgba(255,255,255,0.4)', padding: '2rem', textAlign: 'center' }}>Loading…</p>
        ) : list.length === 0 ? (
          <p style={{ color: 'rgba(255,255,255,0.4)', padding: '2rem', textAlign: 'center' }}>No advertisers yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', minWidth: 760 }}>
              <thead>
                <tr style={{ background: 'rgba(44,163,238,0.1)' }}>
                  {['Business', 'Email', 'Category', 'Coupons', 'Status', 'Actions'].map((h) => (
                    <th key={h} style={{ textAlign: 'left', padding: '0.7rem 1rem', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(255,255,255,0.5)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <tr key={a.id} style={{ borderBottom: '1px solid rgba(44,163,238,0.06)' }}>
                    <td style={{ padding: '0.65rem 1rem', fontWeight: 600 }}>{a.businessName}</td>
                    <td style={{ padding: '0.65rem 1rem', color: 'rgba(255,255,255,0.7)' }}>{a.email}</td>
                    <td style={{ padding: '0.65rem 1rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.78rem' }}>{a.category}</td>
                    <td style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>{a._count.coupons}</td>
                    <td style={{ padding: '0.65rem 1rem' }}>
                      {a.isActive
                        ? <span className="badge-yellow">Active</span>
                        : a.createdBy === 'self'
                          ? <span style={{ display: 'inline-block', background: 'rgba(230,254,0,0.15)', color: '#e6fe00', border: '1px solid rgba(230,254,0,0.4)', fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '2px 9px', borderRadius: 20 }}>Pending</span>
                          : <span className="badge-off">Disabled</span>}
                    </td>
                    <td style={{ padding: '0.65rem 1rem' }}>
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        {!a.isActive && a.createdBy === 'self' && (
                          <button className="btn-yellow" style={{ fontSize: '0.68rem', padding: '0.3rem 0.7rem' }} onClick={() => toggleActive(a)}>✓ Approve</button>
                        )}
                        <button className="btn-ghost" style={{ fontSize: '0.68rem', padding: '0.3rem 0.6rem' }} onClick={() => loginAs(a.id)}>Log in as</button>
                        <button className="btn-ghost" style={{ fontSize: '0.68rem', padding: '0.3rem 0.6rem' }} onClick={() => resetPassword(a)}>Reset PW</button>
                        <button className="btn-ghost" style={{ fontSize: '0.68rem', padding: '0.3rem 0.6rem' }} onClick={() => toggleActive(a)}>{a.isActive ? 'Disable' : 'Enable'}</button>
                        <button className="btn-danger" style={{ fontSize: '0.68rem', padding: '0.3rem 0.6rem' }} onClick={() => remove(a)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}