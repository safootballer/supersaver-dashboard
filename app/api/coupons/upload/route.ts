import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { uploadCouponImage } from '@/lib/cloudinary'
import { isCategory } from '@/lib/categories'

export const dynamic = 'force-dynamic'
// Allow large PNGs
export const maxDuration = 60

// Advertiser uploads a coupon PNG. No size limit enforced.
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const user = session?.user as any
  const advertiserId = user?.advertiserId
  if (!advertiserId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const form = await req.formData()
  const file = form.get('file') as File | null
  const title = (form.get('title') as string | null)?.trim() || null
  let category = (form.get('category') as string | null)?.trim() || user.category

  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  if (!isCategory(category)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
  }
  if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
    return NextResponse.json({ error: 'Only PNG or JPG images are allowed' }, { status: 400 })
  }

  // Convert to base64 data URI for Cloudinary (keep the original type)
  const bytes = Buffer.from(await file.arrayBuffer())
  const dataUri = `data:${file.type};base64,${bytes.toString('base64')}`

  let uploaded
  try {
    uploaded = await uploadCouponImage(dataUri, category)
  } catch (e) {
    console.error('Upload failed:', e)
    return NextResponse.json({ error: 'Image upload failed' }, { status: 500 })
  }

  const coupon = await prisma.coupon.create({
    data: {
      advertiserId,
      category,
      title,
      imageUrl: uploaded.url,
      imagePublicId: uploaded.publicId,
    },
  })

  return NextResponse.json(coupon, { status: 201 })
}
