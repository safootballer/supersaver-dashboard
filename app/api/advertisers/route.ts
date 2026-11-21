import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, sha256 } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isCategory } from '@/lib/categories'

export const dynamic = 'force-dynamic'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') return null
  return session
}

// GET — list all advertisers (admin only)
export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const rows = await prisma.advertiser.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, businessName: true, email: true, category: true,
      website: true, phone: true, isActive: true, createdBy: true, createdAt: true,
      _count: { select: { coupons: true } },
    },
  })
  return NextResponse.json(rows)
}

// POST — create an advertiser account (admin only). Advertisers cannot self-register.
export async function POST(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const businessName = (body.businessName || '').trim()
  const email = (body.email || '').trim().toLowerCase()
  const password = (body.password || '').trim()
  const category = (body.category || '').trim()
  const website = (body.website || '').trim() || null
  const phone = (body.phone || '').trim() || null

  if (!businessName || !email || !password || !category) {
    return NextResponse.json({ error: 'Business name, email, password and category are required' }, { status: 400 })
  }
  if (!isCategory(category)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
  }
  const existing = await prisma.advertiser.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({ error: 'An advertiser with that email already exists' }, { status: 409 })
  }

  const adv = await prisma.advertiser.create({
    data: {
      businessName, email, category, website, phone,
      passwordHash: sha256(password),
      createdBy: (session.user as any).name || 'admin',
    },
  })
  return NextResponse.json({ id: adv.id, businessName: adv.businessName, email: adv.email }, { status: 201 })
}