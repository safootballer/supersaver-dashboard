import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { AdvertiserDashboard } from '@/components/AdvertiserDashboard'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const user = session!.user as any

  if (user.role === 'admin') {
    return (
      <div className="fade-up" style={{ maxWidth: 760, margin: '0 auto' }}>
        <h1 style={{ fontWeight: 900, fontSize: '2rem', color: '#2ca3ee' }}>Admin Dashboard</h1>
        <p style={{ color: 'rgba(255,255,255,0.55)', marginTop: '0.4rem', fontSize: '0.92rem' }}>
          You’re signed in as an administrator.
        </p>
        <div className="glass-card" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.92rem', lineHeight: 1.6 }}>
            Create and manage advertiser accounts, and use <strong style={{ color: '#e6fe00' }}>Log in as</strong>{' '}
            to upload coupons on an advertiser’s behalf.
          </p>
          <Link href="/dashboard/advertisers" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem', textDecoration: 'none' }}>
            Manage Advertisers →
          </Link>
        </div>
      </div>
    )
  }

  return <AdvertiserDashboard category={user.category} businessName={user.name} />
}
