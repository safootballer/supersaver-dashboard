import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { deleteCouponImage } from '@/lib/cloudinary'

export const dynamic = 'force-dynamic'

// DELETE a coupon. Advertiser can delete their own; admin can delete any.
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const couponId = Number(id)
  const session = await getServerSession(authOptions)
  const user = session?.user as any
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const coupon = await prisma.coupon.findUnique({ where: { id: couponId } })
  if (!coupon) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const isOwner = user.advertiserId === coupon.advertiserId
  const isAdmin = user.role === 'admin'
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await deleteCouponImage(coupon.imagePublicId)
  await prisma.coupon.delete({ where: { id: couponId } })
  return NextResponse.json({ ok: true })
}

// PATCH — toggle active/inactive (hide a coupon without deleting it)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const couponId = Number(id)
  const session = await getServerSession(authOptions)
  const user = session?.user as any
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const coupon = await prisma.coupon.findUnique({ where: { id: couponId } })
  if (!coupon) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const isOwner = user.advertiserId === coupon.advertiserId
  const isAdmin = user.role === 'admin'
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const updated = await prisma.coupon.update({
    where: { id: couponId },
    data: { isActive: Boolean(body.isActive) },
  })
  return NextResponse.json(updated)
}
