import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

// PUBLIC — the website fetches this (cross-origin) to render the deal grid.
// GET /api/coupons            → all active coupons
// GET /api/coupons?category=  → active coupons in one category
// GET /api/coupons?mine=1     → (logged-in advertiser) their own coupons, active + inactive
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const mine = searchParams.get('mine')

  // Advertiser viewing their own coupons in the dashboard
  if (mine) {
    const session = await getServerSession(authOptions)
    const advertiserId = (session?.user as any)?.advertiserId
    if (!advertiserId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401, headers: CORS })
    }
    const rows = await prisma.coupon.findMany({
      where: { advertiserId },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(rows, { headers: CORS })
  }

  // Public listing (website)
  const rows = await prisma.coupon.findMany({
    where: {
      isActive: true,
      advertiser: { isActive: true },
      ...(category && category !== 'ALL' ? { category } : {}),
    },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      category: true,
      title: true,
      imageUrl: true,
      createdAt: true,
      advertiser: {
        select: { businessName: true, website: true, phone: true },
      },
    },
  })

  const data = rows.map((r) => ({
    id: r.id,
    category: r.category,
    title: r.title,
    imageUrl: r.imageUrl,
    createdAt: r.createdAt,
    business: r.advertiser.businessName,
    website: r.advertiser.website,
    phone: r.advertiser.phone,
  }))

  return NextResponse.json(data, { headers: CORS })
}
