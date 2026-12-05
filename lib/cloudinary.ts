import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

// Upload a coupon image (PNG or JPG) to Cloudinary, as the advertiser made it.
// No resizing/cropping is applied — advertisers design to the recommended
// 1200 × 600 landscape spec shown on the dashboard.
// Returns the public URL + the public_id (so we can delete it later).
export async function uploadCouponImage(
  dataUri: string,
  category: string
): Promise<{ url: string; publicId: string }> {
  const folder = `supersaver/${category.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`
  const res = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: 'image',
  })
  return { url: res.secure_url, publicId: res.public_id }
}

export async function deleteCouponImage(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
  } catch (e) {
    console.error('Cloudinary delete failed:', e)
  }
}

export default cloudinary
