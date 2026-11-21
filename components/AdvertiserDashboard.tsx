'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { CATEGORIES } from '@/lib/categories'

type Coupon = {
  id: number
  category: string
  title: string | null
  imageUrl: string
  isActive: boolean
  createdAt: string
}

export function AdvertiserDashboard({ category, businessName }: { category: string; businessName: string }) {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [uploadCat, setUploadCat] = useState(category)
  const [title, setTitle] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/coupons?mine=1', { cache: 'no-store' })
    const data = await res.json()
    setCoupons(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files || [])
    const pngs = picked.filter((f) => f.type === 'image/png')
    if (pngs.length !== picked.length) {
      setMsg({ type: 'error', text: 'Only PNG images are accepted. Non-PNG files were skipped.' })
    }
    setFiles(pngs)
  }

  async function upload() {
    if (!files.length) { setMsg({ type: 'error', text: 'Choose at least one PNG file.' }); return }
    setBusy(true); setMsg(null)
    let ok = 0, fail = 0
    for (const file of files) {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('category', uploadCat)
      if (title) fd.append('title', title)
      const res = await fetch('/api/coupons/upload', { method: 'POST', body: fd })
      if (res.ok) ok++; else fail++
    }
    setBusy(false)
    setFiles([]); setTitle('')
    if (inputRef.current) inputRef.current.value = ''
    setMsg({
      type: fail ? 'error' : 'success',
      text: fail ? `${ok} uploaded, ${fail} failed.` : `${ok} coupon${ok > 1 ? 's' : ''} uploaded.`,
    })
    load()
  }

  async function remove(id: number) {
    if (!confirm('Delete this coupon? This cannot be undone.')) return
    await fetch(`/api/coupons/${id}`, { method: 'DELETE' })
    load()
  }

  async function toggle(c: Coupon) {
    await fetch(`/api/coupons/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !c.isActive }),
    })
    load()
  }

  return (
    <div className="fade-up" style={{ maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ fontWeight: 900, fontSize: '2.1rem', color: '#2ca3ee' }}>My Coupons</h1>
      <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '0.3rem', fontSize: '0.88rem' }}>
        {businessName} · Upload your discount cards as PNG images.
      </p>

      {/* Upload panel */}
      <div className="glass-card" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
        <h2 style={{ fontWeight: 800, fontSize: '1.15rem', color: '#fff', marginBottom: '1rem' }}>Upload New Coupon</h2>

        {/* Landscape guidance */}
        <div className="alert-info" style={{ marginBottom: '1.25rem', lineHeight: 1.6 }}>
          <strong style={{ color: '#e6fe00' }}>📐 Please upload LANDSCAPE (wide) coupons.</strong><br />
          Your coupon shows as a wide voucher/gift-card banner on the website, so it must be wider than it is tall.<br />
          <strong style={{ color: '#fff' }}>Recommended size:</strong> 1200 × 600 px (2:1 ratio). Also fine: 1200 × 500 px or 1000 × 500 px.<br />
          <strong style={{ color: '#fff' }}>Format:</strong> PNG only. Portrait (tall) or square images will look stretched or cut off.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label className="field-label">Category</label>
            <select className="input-field" value={uploadCat} onChange={(e) => setUploadCat(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Title (optional)</label>
            <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 20% off this month" />
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <label className="field-label">PNG Image(s) — you can select several at once</label>
          <input ref={inputRef} className="input-field" type="file" accept="image/png" multiple onChange={onPick}
            style={{ padding: '0.5rem' }} />
          <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', marginTop: '0.4rem' }}>
            Landscape (wide) PNG — recommended 1200 × 600 px. No file-size limit.
          </p>
        </div>

        {msg && <div className={`alert-${msg.type === 'success' ? 'success' : 'error'}`} style={{ marginTop: '1rem' }}>{msg.text}</div>}

        <button className="btn-yellow" onClick={upload} disabled={busy} style={{ marginTop: '1.25rem' }}>
          {busy ? 'Uploading…' : files.length > 1 ? `Upload ${files.length} Coupons` : 'Upload Coupon'}
        </button>
      </div>

      {/* Coupon grid */}
      <h2 style={{ fontWeight: 800, fontSize: '1.3rem', color: '#fff', margin: '2rem 0 1rem' }}>
        Your Coupons {coupons.length > 0 && <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', fontWeight: 400 }}>({coupons.length})</span>}
      </h2>

      {loading ? (
        <p style={{ color: 'rgba(255,255,255,0.4)', padding: '2rem', textAlign: 'center' }}>Loading…</p>
      ) : coupons.length === 0 ? (
        <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.6rem' }}>🎟️</div>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>No coupons yet. Upload your first one above.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.25rem' }}>
          {coupons.map((c) => (
            <div key={c.id} className="glass-card" style={{ overflow: 'hidden', opacity: c.isActive ? 1 : 0.55 }}>
              <div style={{ position: 'relative', background: '#000' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.imageUrl} alt={c.title || 'Coupon'} style={{ width: '100%', display: 'block' }} />
                <span style={{ position: 'absolute', top: 8, left: 8 }} className={c.isActive ? 'badge-yellow' : 'badge-off'}>
                  {c.isActive ? 'Live' : 'Hidden'}
                </span>
              </div>
              <div style={{ padding: '0.75rem' }}>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)', fontWeight: 600, minHeight: '1.1rem' }}>
                  {c.title || '—'}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{c.category}</div>
                <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.7rem' }}>
                  <button className="btn-ghost" style={{ flex: 1, fontSize: '0.72rem' }} onClick={() => toggle(c)}>
                    {c.isActive ? 'Hide' : 'Show'}
                  </button>
                  <button className="btn-danger" onClick={() => remove(c.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}