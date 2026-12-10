const PHOTO_DATA_URL_PREFIX = 'data:image/jpeg;base64,'
export const MAX_COUPON_PHOTO_DATA_URL_LENGTH = 400_000

const maxSourceFileBytes = 16 * 1024 * 1024
const maxPhotoDimension = 1280
const photoQualities = [0.82, 0.72, 0.62, 0.52, 0.42]

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('The selected photo could not be read.'))
      }
    }

    reader.onerror = () => {
      reject(reader.error ?? new Error('The selected photo could not be read.'))
    }

    reader.readAsDataURL(file)
  })
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()

    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('This image format could not be opened.'))
    image.src = source
  })
}

export function isStoredCouponPhoto(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.startsWith(PHOTO_DATA_URL_PREFIX) &&
    value.length <= MAX_COUPON_PHOTO_DATA_URL_LENGTH &&
    /^[A-Za-z0-9+/]*={0,2}$/.test(value.slice(PHOTO_DATA_URL_PREFIX.length))
  )
}

export async function compressCouponPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Choose an image file to add a coupon photo.')
  }

  if (file.size > maxSourceFileBytes) {
    throw new Error('Choose a photo smaller than 16 MB.')
  }

  const image = await loadImage(await readFileAsDataUrl(file))

  if (image.naturalWidth * image.naturalHeight > 40_000_000) {
    throw new Error('This photo has too many pixels. Choose a smaller image.')
  }

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Photo processing is not available in this browser.')
  }

  let scale = Math.min(
    1,
    maxPhotoDimension / Math.max(image.naturalWidth, image.naturalHeight)
  )

  while (scale > 0) {
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    for (const quality of photoQualities) {
      const photo = canvas.toDataURL('image/jpeg', quality)

      if (photo.length <= MAX_COUPON_PHOTO_DATA_URL_LENGTH) {
        return photo
      }
    }

    if (Math.max(canvas.width, canvas.height) <= 360) {
      break
    }

    scale *= 0.75
  }

  throw new Error(
    'This photo is still too large to save. Choose a smaller image or crop it.'
  )
}
