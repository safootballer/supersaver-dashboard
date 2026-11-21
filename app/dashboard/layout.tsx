import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Sidebar } from '@/components/Sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')
  const user = session.user as any

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#000' }}>
      <Sidebar
        name={user.name}
        role={user.role}
        category={user.category}
        impersonated={user.impersonated}
      />
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', background: '#000', minWidth: 0 }}>
        {children}
      </main>
    </div>
  )
}
