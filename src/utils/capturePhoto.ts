import { cropGeometry } from './cropGeometry'

export async function capturePhoto(video: HTMLVideoElement, mirrored: boolean): Promise<Blob> {
  const crop = cropGeometry(video.videoWidth, video.videoHeight)
  const canvas = document.createElement('canvas')
  canvas.width = crop.width
  canvas.height = crop.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('The image canvas is unavailable. Retry or reopen your camera.')
  if (mirrored) {
    context.translate(canvas.width, 0)
    context.scale(-1, 1)
  }
  try {
    context.drawImage(video, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, crop.width, crop.height)
  } catch {
    throw new Error('The frame could not be captured. Wait for the camera and try again.')
  }
  return new Promise((resolve, reject) => {
    const exportError = () =>
      new Error('The photo could not be exported. Try taking the shot again.')
    try {
      canvas.toBlob(
        (blob) => (blob && blob.size ? resolve(blob) : reject(exportError())),
        'image/jpeg',
        0.92,
      )
    } catch {
      reject(exportError())
    }
  })
}
