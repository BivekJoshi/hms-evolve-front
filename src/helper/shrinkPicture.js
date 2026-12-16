const loadImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('This picture can’t be read. Choose a PNG or JPG.'))
    image.src = url
  })

/** Draw `source` (a picture or a video, `width` by `height`) as a file, its longest side at most `longest` pixels. */
export async function drawPicture(source, { width, height, longest, name, type }) {
  const scale = Math.min(1, longest / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const context = canvas.getContext('2d')
  if (type === 'image/jpeg') {
    // A JPEG has no see-through parts: they would turn black.
    context.fillStyle = '#FFFFFF'
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.88))
  if (!blob) throw new Error('This picture can’t be read. Choose a PNG or JPG.')
  return new File([blob], name, { type })
}

async function shrink(file, options) {
  const url = URL.createObjectURL(file)
  try {
    const image = await loadImage(url)
    return await drawPicture(image, { width: image.naturalWidth, height: image.naturalHeight, ...options })
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Sharp on paper at the size a logo is printed. See-through parts stay see-through. */
export const shrinkLogo = (file) => shrink(file, { longest: 600, name: 'logo.png', type: 'image/png' })

/** Large enough to know a face by. */
export const PHOTO = { longest: 640, name: 'photo.jpg', type: 'image/jpeg' }
export const shrinkPhoto = (file) => shrink(file, PHOTO)

/** Across the whole width of a large screen. */
export const shrinkCover = (file) => shrink(file, { longest: 2000, name: 'cover.jpg', type: 'image/jpeg' })

const MAX_PNG = 2.5 * 1024 * 1024

/** For the web page. A PNG stays one, for a logo has see-through parts; a photo saved as PNG would be far too large. */
export async function shrinkSitePicture(file) {
  if (file.type === 'image/png') {
    const picture = await shrink(file, { longest: 1200, name: 'picture.png', type: 'image/png' })
    if (picture.size < MAX_PNG) return picture
  }
  return shrink(file, { longest: 1800, name: 'picture.jpg', type: 'image/jpeg' })
}
