import { afterEach, expect, it, vi } from 'vitest'
import { capturePhoto } from '../../src/utils/capturePhoto'
import { photoFilename } from '../../src/utils/downloadPhoto'
const video = { videoWidth: 800, videoHeight: 480 } as HTMLVideoElement
function canvasMock(blob: Blob | null) {
  const ctx = { drawImage: vi.fn(), translate: vi.fn(), scale: vi.fn() }
  const canvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => ctx),
    toBlob: vi.fn((callback: BlobCallback) => callback(blob)),
  }
  vi.stubGlobal('document', { createElement: vi.fn(() => canvas) })
  return { canvas, ctx }
}
afterEach(() => {
  vi.unstubAllGlobals()
})
it.each([true, false])('encodes the centered video crop, mirrored=%s', async (mirrored) => {
  const jpeg = new Blob(['pixels'], { type: 'image/jpeg' })
  const { canvas, ctx } = canvasMock(jpeg)
  expect(await capturePhoto(video, mirrored)).toBe(jpeg)
  expect([canvas.width, canvas.height]).toEqual([360, 480])
  expect(ctx.drawImage).toHaveBeenCalledWith(video, 220, 0, 360, 480, 0, 0, 360, 480)
  if (mirrored) {
    expect(ctx.translate).toHaveBeenCalledWith(360, 0)
    expect(ctx.scale).toHaveBeenCalledWith(-1, 1)
    expect(ctx.scale.mock.invocationCallOrder[0]).toBeLessThan(
      ctx.drawImage.mock.invocationCallOrder[0],
    )
  } else expect(ctx.scale).not.toHaveBeenCalled()
  expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.92)
})
it('reports missing bytes and encoder exceptions', async () => {
  const { canvas } = canvasMock(null)
  await expect(capturePhoto(video, false)).rejects.toThrow('exported')
  canvas.toBlob.mockImplementation(() => {
    throw new Error('encoder')
  })
  await expect(capturePhoto(video, false)).rejects.toThrow('exported')
})
it('reports draw failures', async () => {
  const { ctx } = canvasMock(null)
  ctx.drawImage.mockImplementation(() => {
    throw new Error()
  })
  await expect(capturePhoto(video, false)).rejects.toThrow('captured')
})
it.each([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/avif', 'avif'],
])('names the actual %s export at capture time', (mime, extension) => {
  expect(photoFilename('natural-stand', new Date(2026, 11, 2, 14, 3, 9), mime)).toBe(
    'poseguide-natural-stand-20261202-140309.' + extension,
  )
})
