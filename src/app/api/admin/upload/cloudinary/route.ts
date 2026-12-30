import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'

const ALLOWED_FOLDERS: Record<string, string> = {
  hero: 'medassist/hero',
  testimonials: 'medassist/testimonials',
}

function resolveFolder(raw?: string | null): string {
  if (raw && ALLOWED_FOLDERS[raw]) {
    return ALLOWED_FOLDERS[raw]
  }
  return ALLOWED_FOLDERS.hero
}

function getCloudinaryCredentials() {
  const cloudName = (
    process.env.Cloud_name ||
    process.env.cloud_name ||
    process.env.CLOUDINARY_CLOUD_NAME ||
    ''
  ).trim()

  const apiKey = (
    process.env.cloudinary_key ||
    process.env.CLOUDINARY_API_KEY ||
    ''
  ).trim()

  const apiSecret = (
    process.env.cloudinary_secret ||
    process.env.CLOUDINARY_API_SECRET ||
    ''
  ).trim()

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      'Cloudinary credentials (Cloud_name, cloudinary_key, cloudinary_secret) are missing in environment variables.'
    )
  }

  return { cloudName, apiKey, apiSecret }
}

function signCloudinaryParams(params: Record<string, string | number>, apiSecret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&')

  return createHash('sha1')
    .update(`${toSign}${apiSecret}`)
    .digest('hex')
}

export async function GET(req: NextRequest) {
  try {
    const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials()
    const timestamp = Math.floor(Date.now() / 1000)
    const folder = resolveFolder(req.nextUrl.searchParams.get('folder'))
    const signature = signCloudinaryParams({ folder, timestamp }, apiSecret)

    return NextResponse.json(
      { cloudName, apiKey, timestamp, folder, signature },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err: any) {
    console.error('[cloudinary signature error]:', err)
    return NextResponse.json(
      { error: err.message || 'Cloudinary is not configured.' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials()
    const incoming = await req.formData()
    const file = incoming.get('file')
    const folderParam = incoming.get('folder')

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 })
    }

    const timestamp = Math.floor(Date.now() / 1000)
    const folder = resolveFolder(
      typeof folderParam === 'string' ? folderParam : req.nextUrl.searchParams.get('folder')
    )
    const signature = signCloudinaryParams({ folder, timestamp }, apiSecret)

    const outbound = new FormData()
    outbound.append('file', file)
    outbound.append('api_key', apiKey)
    outbound.append('timestamp', String(timestamp))
    outbound.append('folder', folder)
    outbound.append('signature', signature)

    const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: outbound,
    })

    const data = await uploadRes.json()
    if (!uploadRes.ok || !data.secure_url) {
      throw new Error(data?.error?.message || 'Cloudinary upload failed.')
    }

    return NextResponse.json({
      secure_url: data.secure_url,
      public_id: data.public_id,
      width: data.width,
      height: data.height,
    })
  } catch (err: any) {
    console.error('[cloudinary upload error]:', err)
    return NextResponse.json(
      { error: err.message || 'Failed to upload image to Cloudinary.' },
      { status: 500 }
    )
  }
}
