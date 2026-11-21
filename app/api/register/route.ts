import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sha256 } from '@/lib/auth'
import { isCategory } from '@/lib/categories'

export const dynamic = 'force-dynamic'

// PUBLIC self-registration — an advertiser creates their own account.
export async function POST(req: NextRequest) {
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
  if (password.length < 6) {
    return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
  }
  if (!isCategory(category)) {
    return NextResponse.json({ error: 'Please choose a valid category' }, { status: 400 })
  }
  const existing = await prisma.advertiser.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({ error: 'An account with that email already exists' }, { status: 409 })
  }

  await prisma.advertiser.create({
    data: {
      businessName, email, category, website, phone,
      passwordHash: sha256(password),
      createdBy: 'self',
      isActive: false, // pending — admin must approve before they can log in / show coupons
    },
  })

  return NextResponse.json({ ok: true, pending: true }, { status: 201 })
}