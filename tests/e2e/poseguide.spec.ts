import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { installCamera } from './cameraFixture'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function openCamera(page: Page) {
  await button(page, 'View Natural Stand').click()
  await button(page, 'Use this pose').click()
}
const shutter = (page: Page) => button(page, 'Capture photo')
test.beforeEach(async ({ page }) => {
  await installCamera(page)
  await page.goto('/')
})

test('library, filters, details, help and camera permission boundary', async ({ page }) => {
  await expect(page.locator('.pose-card')).toHaveCount(10)
  await button(page, 'How to use').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await button(page, 'Portrait').click()
  await expect(page.locator('.pose-card')).toHaveCount(2)
  await button(page, 'View Over the Shoulder').click()
  await expect(page.getByRole('heading', { name: 'Over the Shoulder' })).toBeVisible()
  expect(await page.evaluate(() => window.fixture.requests.length)).toBe(0)
  await page.goBack()
  await expect(button(page, 'Portrait')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'All Poses').click()
  await openCamera(page)
  await expect(shutter(page)).toBeEnabled()
  expect(await page.evaluate(() => window.fixture.requests)).toEqual([
    {
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1920 },
        height: { ideal: 1080 },
      },
    },
  ])
})

for (const mode of ['rear', 'front', 'narrow'] as const) {
  test('capture matches centered video pixels and orientation — ' + mode, async ({ page }) => {
    if (mode === 'narrow')
      await page.evaluate(() => {
        window.fixture.narrow = true
      })
    await openCamera(page)
    await expect(shutter(page)).toBeEnabled()
    if (mode === 'front') {
      await button(page, 'Switch camera').click()
      await expect(page.locator('video')).toHaveCSS('transform', 'matrix(-1, 0, 0, 1, 0, 0)')
      expect(await page.evaluate(() => window.fixture.streams[0].getTracks()[0].readyState)).toBe(
        'ended',
      )
    } else await expect(page.locator('video')).toHaveCSS('transform', 'none')
    await expect(page.locator('video')).toHaveCSS('object-fit', 'cover')
    const bounds = await page.locator('video').boundingBox()
    expect(bounds!.width / bounds!.height).toBeCloseTo(0.75, 2)
    await expect(page.locator('.overlay')).toHaveCSS('opacity', '0.5')
    await page.getByLabel('Overlay opacity').focus()
    await page.keyboard.press('End')
    await expect(page.locator('output')).toHaveText('100%')
    await expect(page.locator('.overlay')).toHaveCSS('opacity', '1')
    await button(page, 'Show overlay').click()
    await expect(page.locator('.overlay')).toHaveCount(0)
    await button(page, 'Flip pose').click()
    await button(page, 'Show overlay').click()
    await expect(page.locator('.overlay')).toHaveCSS('transform', 'matrix(-1, 0, 0, 1, 0, 0)')
    expect(await page.evaluate(() => window.fixture.requests.length)).toBe(mode === 'front' ? 2 : 1)
    await shutter(page).click()
    await expect(page.getByRole('heading', { name: 'Photo preview' })).toBeVisible()
    const image = page.locator('.result-photo')
    const url = await image.getAttribute('src')
    const pixels = await image.evaluate(async (el: HTMLImageElement, mirrored) => {
      await el.decode()
      const c = document.createElement('canvas')
      c.width = el.naturalWidth
      c.height = el.naturalHeight
      const ctx = c.getContext('2d')!
      ctx.drawImage(el, 0, 0)
      const data = ctx.getImageData(0, 0, c.width, c.height).data
      const colors = [
        [208, 32, 32],
        [32, 144, 48],
        [32, 64, 176],
        [224, 192, 48],
      ]
      let mismatches = 0
      for (let y = 0; y < c.height; y++)
        for (let x = 0; x < c.width; x++) {
          // Exclude codec ringing at the quadrant boundaries.
          if (Math.abs(x - c.width / 2) < 8 || Math.abs(y - c.height / 2) < 8) continue
          const right = mirrored ? x < c.width / 2 : x >= c.width / 2
          const expected = colors[Number(right) + 2 * Number(y >= c.height / 2)]
          const offset = 4 * (y * c.width + x)
          if (expected.some((value, i) => Math.abs(data[offset + i] - value) > 16)) mismatches++
        }
      return { width: c.width, height: c.height, mismatches }
    }, mode === 'front')
    expect(pixels).toEqual({
      width: mode === 'narrow' ? 300 : 360,
      height: mode === 'narrow' ? 400 : 480,
      mismatches: 0,
    })
    expect(
      await page.evaluate(() =>
        window.fixture.streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended')),
      ),
    ).toBe(true)
    await expect(page.getByRole('link', { name: 'Open image' })).toHaveAttribute('href', url!)
    const downloadPromise = page.waitForEvent('download')
    await button(page, 'Download photo').click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/^poseguide-natural-stand-\d{8}-\d{6}\.jpg$/)
    const file = await readFile((await download.path())!)
    expect([...file.subarray(0, 3)]).toEqual([255, 216, 255])
    await button(page, 'Retake').click()
    await expect(shutter(page)).toBeEnabled()
    await expect(page.getByRole('heading', { name: 'Natural Stand' })).toBeVisible()
    await expect(button(page, 'Flip pose')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.overlay')).toHaveCSS('opacity', '1')
    expect(await page.evaluate(() => window.fixture.revoked)).toContain(url)
    await shutter(page).click()
    await button(page, 'Choose another pose').click()
    await expect(page.locator('.pose-card')).toHaveCount(10)
  })
}

test('pending permission and stale resolution after leaving', async ({ page }) => {
  await page.evaluate(() => {
    window.fixture.pending = true
  })
  await openCamera(page)
  await expect(shutter(page)).toBeDisabled()
  await button(page, 'Return to gallery').click()
  await expect(page.locator('.pose-card')).toHaveCount(10)
  await page.evaluate(() => window.fixture.resolve?.())
  await expect
    .poll(() => page.evaluate(() => window.fixture.streams.map((s) => s.getTracks()[0].readyState)))
    .toEqual(['ended'])
})
test('permission denial, retry, interrupted stream, and back cleanup', async ({ page }) => {
  await page.evaluate(() => {
    window.fixture.fail = 'NotAllowedError'
  })
  await openCamera(page)
  await expect(page.getByText(/Camera access was denied/)).toBeVisible()
  await expect(shutter(page)).toBeDisabled()
  await page.evaluate(() => {
    delete window.fixture.fail
  })
  await button(page, 'Retry camera').click()
  await expect(shutter(page)).toBeEnabled()
  await page.evaluate(() =>
    window.fixture.streams[0].getTracks()[0].dispatchEvent(new Event('mute')),
  )
  await expect(page.getByText(/camera was interrupted/)).toBeVisible()
  await expect(shutter(page)).toBeDisabled()
  await button(page, 'Retry camera').click()
  await expect(shutter(page)).toBeEnabled()
  await page.goBack()
  await expect(button(page, 'Use this pose')).toBeVisible()
  expect(
    await page.evaluate(() =>
      window.fixture.streams.every((s) => s.getTracks()[0].readyState === 'ended'),
    ),
  ).toBe(true)
})
test('restores camera when requested lens is unavailable', async ({ page }) => {
  await page.evaluate(() => {
    window.fixture.refuseSwitch = true
  })
  await openCamera(page)
  await button(page, 'Switch camera').click()
  await expect(page.getByText(/previous camera is active/)).toBeVisible()
  await expect(shutter(page)).toBeEnabled()
  expect(
    await page.evaluate(() => window.fixture.streams.map((s) => s.getTracks()[0].readyState)),
  ).toEqual(['ended', 'ended', 'live'])
})
for (const size of [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 667, height: 375 },
]) {
  test('layouts fit ' + size.width + 'px viewport', async ({ page }) => {
    await page.setViewportSize(size)
    async function fits() {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
    }
    await fits()
    if (size.width < 500)
      expect(
        await page
          .locator('.pose-grid')
          .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length),
      ).toBe(2)
    await button(page, 'View Natural Stand').click()
    await fits()
    await button(page, 'Use this pose').click()
    await expect(shutter(page)).toBeEnabled()
    await fits()
    await expect(shutter(page)).toBeInViewport({ ratio: 1 })
    await shutter(page).click()
    await expect(button(page, 'Download photo')).toBeInViewport({ ratio: 1 })
    await fits()
  })
}

for (const reason of [
  'NotFoundError',
  'NotReadableError',
  'unexpected',
  'playback',
  'insecure',
  'unsupported',
]) {
  test('actionable startup error — ' + reason, async ({ page }) => {
    await page.evaluate((value) => {
      if (value === 'insecure') Object.defineProperty(window, 'isSecureContext', { value: false })
      else if (value === 'unsupported')
        Object.defineProperty(navigator, 'mediaDevices', { value: undefined })
      else if (value === 'playback')
        HTMLMediaElement.prototype.play = () => Promise.reject(new Error('Playback blocked'))
      else window.fixture.fail = value
    }, reason)
    await openCamera(page)
    const message: Record<string, RegExp> = {
      NotFoundError: /No compatible camera/,
      NotReadableError: /camera is busy/,
      unexpected: /camera could not start/,
      playback: /Video playback stopped/,
      insecure: /needs HTTPS/,
      unsupported: /unavailable in this browser/,
    }
    await expect(page.getByText(message[reason])).toBeVisible()
    await expect(shutter(page)).toBeDisabled()
    await expect(button(page, 'Retry camera')).toBeVisible()
    await button(page, 'Return to gallery').click()
    await expect(page.locator('.pose-card')).toHaveCount(10)
  })
}
test('recovers from an encoder failure without losing the stream', async ({ page }) => {
  await openCamera(page)
  await expect(shutter(page)).toBeEnabled()
  await page.evaluate(() => {
    const original = HTMLCanvasElement.prototype.toBlob
    HTMLCanvasElement.prototype.toBlob = function (callback) {
      HTMLCanvasElement.prototype.toBlob = original
      callback(null)
    }
  })
  await shutter(page).click()
  await expect(page.getByText(/photo could not be exported/)).toBeVisible()
  await shutter(page).click()
  await expect(page.getByRole('heading', { name: 'Photo preview' })).toBeVisible()
  expect(await page.evaluate(() => window.fixture.requests.length)).toBe(1)
})
test('releases the stream and clears the video on pagehide', async ({ page }) => {
  await openCamera(page)
  await expect(shutter(page)).toBeEnabled()
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  await expect(shutter(page)).toBeDisabled()
  expect(await page.locator('video').evaluate((el: HTMLVideoElement) => el.srcObject)).toBeNull()
  expect(await page.evaluate(() => window.fixture.streams[0].getTracks()[0].readyState)).toBe(
    'ended',
  )
})
