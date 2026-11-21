import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { AdvertiserManager } from '@/components/AdvertiserManager'

export const dynamic = 'force-dynamic'

export default async function AdvertisersPage() {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') redirect('/dashboard')
  return <AdvertiserManager />
}
