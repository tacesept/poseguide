import type { Page } from '@playwright/test'

interface CameraFixture {
  requests: MediaStreamConstraints[]
  streams: MediaStream[]
  pending: boolean
  resolve?: () => void
  fail?: string
  refuseSwitch: boolean
  narrow: boolean
  revoked: string[]
}
declare global {
  interface Window {
    fixture: CameraFixture
  }
}
export async function installCamera(page: Page) {
  await page.addInitScript(() => {
    const f: CameraFixture = {
      requests: [],
      streams: [],
      pending: false,
      refuseSwitch: false,
      narrow: false,
      revoked: [],
    }
    window.fixture = f
    const revoke = URL.revokeObjectURL
    URL.revokeObjectURL = (url) => {
      f.revoked.push(url)
      revoke.call(URL, url)
    }
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async (options: MediaStreamConstraints) => {
        f.requests.push(options)
        if (f.pending)
          await new Promise<void>((resolve) => {
            f.resolve = resolve
          })
        if (f.fail) throw new DOMException('Synthetic camera error', f.fail)
        const mode = (options.video as MediaTrackConstraints)
          .facingMode as ConstrainDOMStringParameters
        const facing =
          (mode.exact ?? mode.ideal) === 'user' && !f.refuseSwitch ? 'user' : 'environment'
        const canvas = document.createElement('canvas')
        canvas.width = f.narrow ? 300 : 800
        canvas.height = f.narrow ? 600 : 480
        const ctx = canvas.getContext('2d')!
        const paint = () => {
          ctx.fillStyle = '#ff00ff'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
          const x = f.narrow ? 0 : 220,
            y = f.narrow ? 100 : 0
          const w = f.narrow ? 300 : 360,
            h = f.narrow ? 400 : 480
          for (const [index, color] of ['#d02020', '#209030', '#2040b0', '#e0c030'].entries()) {
            ctx.fillStyle = color
            ctx.fillRect(
              x + ((index % 2) * w) / 2,
              y + (Math.floor(index / 2) * h) / 2,
              w / 2,
              h / 2,
            )
          }
        }
        paint()
        const stream = canvas.captureStream(20)
        const track = stream.getVideoTracks()[0]
        const timer = window.setInterval(paint, 50)
        const stop = track.stop.bind(track)
        track.stop = () => {
          clearInterval(timer)
          stop()
        }
        const settings = track.getSettings.bind(track)
        track.getSettings = () => ({ ...settings(), facingMode: facing, deviceId: facing })
        f.streams.push(stream)
        return stream
      },
    })
  })
}
