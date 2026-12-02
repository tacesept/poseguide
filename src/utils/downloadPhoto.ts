import type { Photo } from '../types/pose'
const extensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/bmp': 'bmp',
  'image/tiff': 'tif',
}
export function photoFilename(poseId: string, time: Date, mime: string) {
  const extension = extensions[mime.toLowerCase()]
  if (!extension)
    throw new Error('The browser returned an unsupported image format. Try another browser.')
  const pad = (n: number) => String(n).padStart(2, '0')
  const date = String(time.getFullYear()) + pad(time.getMonth() + 1) + pad(time.getDate())
  const clock = pad(time.getHours()) + pad(time.getMinutes()) + pad(time.getSeconds())
  return ['poseguide', poseId, date, clock].join('-') + '.' + extension
}
export function downloadPhoto(photo: Photo) {
  const anchor = document.createElement('a')
  anchor.href = photo.url
  anchor.download = photo.filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
}
