import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

// Upload a PNG (as a base64 data URI) to Cloudinary.
// Returns the public URL + the public_id (so we can delete it later).
export async function uploadCouponImage(
  dataUri: string,
  category: string
): Promise<{ url: string; publicId: string }> {
  const folder = `supersaver/${category.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`
  const res = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: 'image',
    format: 'png',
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
