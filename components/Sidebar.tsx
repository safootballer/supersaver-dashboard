'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

export function Sidebar({
  name, role, category, impersonated,
}: { name: string; role: string; category?: string; impersonated?: boolean }) {
  const pathname = usePathname()
  const isAdmin = role === 'admin'

  const link = (href: string, label: string, icon: string) => {
    const active = pathname === href
    return (
      <Link href={href} style={{
        display: 'flex', alignItems: 'center', gap: '0.6rem',
        padding: '0.65rem 0.85rem', borderRadius: 9, textDecoration: 'none',
        fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 600, letterSpacing: '0.03em',
        fontSize: '0.95rem',
        color: active ? '#2ca3ee' : 'rgba(255,255,255,0.6)',
        background: active ? 'rgba(44,163,238,0.12)' : 'transparent',
        border: active ? '1px solid rgba(44,163,238,0.3)' : '1px solid transparent',
      }}>
        <span style={{ fontSize: '1rem' }}>{icon}</span>{label}
      </Link>
    )
  }

  return (
    <aside style={{
      width: 248, flexShrink: 0, background: 'rgba(11,21,32,0.7)',
      borderRight: '1px solid rgba(44,163,238,0.18)', padding: '1.5rem 1rem',
      display: 'flex', flexDirection: 'column', gap: '1.25rem', minHeight: '100vh',
    }}>
      <div>
        <div className="badge-yellow" style={{ marginBottom: '0.6rem' }}>Super Saver</div>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: '1.15rem', color: '#fff', lineHeight: 1.15 }}>
          {name}
        </div>
        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {isAdmin ? 'Administrator' : category || 'Advertiser'}
        </div>
      </div>

      {impersonated && (
        <div className="alert-info" style={{ fontSize: '0.72rem', padding: '0.5rem 0.65rem' }}>
          Viewing as advertiser (admin)
        </div>
      )}

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        {link('/dashboard', 'My Coupons', '🎟️')}
        {isAdmin && link('/dashboard/advertisers', 'Advertisers', '👥')}
      </nav>

      <div style={{ marginTop: 'auto' }}>
        <button onClick={() => signOut({ callbackUrl: '/login' })} className="btn-ghost" style={{ width: '100%' }}>
          Sign Out
        </button>
      </div>
    </aside>
  )
}
