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
    const ok = picked.filter((f) => f.type === 'image/png' || f.type === 'image/jpeg')
    if (ok.length !== picked.length) {
      setMsg({ type: 'error', text: 'Only PNG or JPG images are accepted. Other files were skipped.' })
    }
    setFiles(ok)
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

        {/* ── Coupon Design Guidelines ───────────────────────────── */}
        <div style={{
          marginBottom: '1.5rem', border: '1px solid rgba(44,163,238,0.3)', borderRadius: 12,
          background: 'rgba(8,24,48,0.55)', overflow: 'hidden',
        }}>
          <div style={{ background: 'rgba(44,163,238,0.15)', padding: '0.7rem 1rem', borderBottom: '1px solid rgba(44,163,238,0.25)' }}>
            <strong style={{ color: '#e6fe00', fontSize: '0.95rem', letterSpacing: '0.02em' }}>📐 How to design your coupon</strong>
          </div>

          <div style={{ padding: '1.1rem 1rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.25rem', alignItems: 'center' }}>
            {/* Visual safe-zone diagram (square canvas) */}
            <div>
              <div style={{
                width: '100%', maxWidth: 200, margin: '0 auto', aspectRatio: '1 / 1',
                background: 'linear-gradient(135deg,#0b2b4a,#07203f)',
                border: '2px solid #2ca3ee', borderRadius: 8, position: 'relative',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <div style={{
                  position: 'absolute', inset: '12%', border: '2px dashed rgba(230,254,0,0.6)', borderRadius: 5,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
                }}>
                  <span style={{ color: 'rgba(230,254,0,0.85)', fontSize: '0.62rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: '0.04em' }}>
                    LOGO · OFFER · CODE<br />keep inside this area
                  </span>
                </div>
                <span style={{ position: 'absolute', top: 4, left: 7, color: 'rgba(255,255,255,0.45)', fontSize: '0.56rem', fontWeight: 600 }}>800 px</span>
                <span style={{ position: 'absolute', bottom: 4, right: 7, color: 'rgba(255,255,255,0.45)', fontSize: '0.56rem', fontWeight: 600 }}>800 px</span>
              </div>
              <p style={{ textAlign: 'center', fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.45rem' }}>
                Square · 1:1 ratio
              </p>
            </div>

            {/* Spec list */}
            <div style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.65 }}>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span style={{ color: '#4ade80' }}>✓</span>
                <span><strong style={{ color: '#fff' }}>Size:</strong> make your coupon <strong style={{ color: '#e6fe00' }}>800 × 800 px</strong> (square, 1:1).</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span style={{ color: '#4ade80' }}>✓</span>
                <span><strong style={{ color: '#fff' }}>Format:</strong> PNG (or high-quality JPG).</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span style={{ color: '#4ade80' }}>✓</span>
                <span><strong style={{ color: '#fff' }}>Safe area:</strong> keep your logo, offer and code inside the dashed box — leave a margin so nothing is trimmed on small screens.</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span style={{ color: '#4ade80' }}>✓</span>
                <span><strong style={{ color: '#fff' }}>Text:</strong> big and high-contrast — one clear offer per coupon.</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span style={{ color: '#f87171' }}>✗</span>
                <span>Avoid tall/portrait or very wide images, tiny text, or important details at the very edges.</span>
              </div>
              <p style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.55)', marginTop: '0.6rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.5rem' }}>
                <strong style={{ color: '#e6fe00' }}>Please design to 800 × 800 (1:1 square).</strong> Images that aren’t square may appear cropped on the website.
              </p>
            </div>
          </div>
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
          <label className="field-label">Coupon Image(s) — PNG or JPG, you can select several at once</label>
          <input ref={inputRef} className="input-field" type="file" accept="image/png,image/jpeg" multiple onChange={onPick}
            style={{ padding: '0.5rem' }} />
          <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', marginTop: '0.4rem' }}>
            Square PNG or JPG — recommended 800 × 800 px. No file-size limit.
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
