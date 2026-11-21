import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, makeImpersonateToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// Admin requests a short-lived token to "log in as" an advertiser.
// The browser then calls signIn('impersonate', { token }) with it.
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { advertiserId } = await req.json()
  const adv = await prisma.advertiser.findUnique({ where: { id: Number(advertiserId) } })
  if (!adv) return NextResponse.json({ error: 'Advertiser not found' }, { status: 404 })

  const token = makeImpersonateToken(adv.id)
  return NextResponse.json({ token })
}
