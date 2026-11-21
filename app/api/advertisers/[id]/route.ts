import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, sha256 } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isCategory } from '@/lib/categories'

export const dynamic = 'force-dynamic'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  return (session?.user as any)?.role === 'admin'
}

// PATCH — edit an advertiser (details, category, reset password, enable/disable)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const body = await req.json()

  const data: any = {}
  if (typeof body.businessName === 'string') data.businessName = body.businessName.trim()
  if (typeof body.website === 'string') data.website = body.website.trim() || null
  if (typeof body.phone === 'string') data.phone = body.phone.trim() || null
  if (typeof body.isActive === 'boolean') data.isActive = body.isActive
  if (typeof body.category === 'string') {
    if (!isCategory(body.category)) {
      return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
    }
    data.category = body.category
  }
  if (body.password) data.passwordHash = sha256(String(body.password).trim())

  const updated = await prisma.advertiser.update({ where: { id: Number(id) }, data })
  return NextResponse.json({ id: updated.id, isActive: updated.isActive })
}

// DELETE — remove an advertiser (coupons cascade-delete via FK)
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  await prisma.advertiser.delete({ where: { id: Number(id) } })
  return NextResponse.json({ ok: true })
}
