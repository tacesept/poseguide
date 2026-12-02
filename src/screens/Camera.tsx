import {
  ArrowLeft,
  CameraOff,
  Eye,
  EyeOff,
  FlipHorizontal2,
  LoaderCircle,
  RotateCcw,
  SwitchCamera,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useCamera } from '../hooks/useCamera'
import type { OverlaySettings, Photo, PoseTemplate } from '../types/pose'
import { capturePhoto } from '../utils/capturePhoto'
import { photoFilename } from '../utils/downloadPhoto'

interface CameraProps {
  pose: PoseTemplate
  overlay: OverlaySettings
  setOverlay: (value: OverlaySettings) => void
  back: () => void
  gallery: () => void
  captured: (photo: Photo) => void
}
export function Camera({ pose, overlay, setOverlay, back, gallery, captured }: CameraProps) {
  const camera = useCamera()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const taking = useRef(false)
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])
  async function shutter() {
    const video = camera.videoRef.current
    if (taking.current || !video || !camera.isReady()) return
    taking.current = true
    setBusy(true)
    setError('')
    const at = new Date()
    const source = video.srcObject
    try {
      const blob = await capturePhoto(video, camera.mirrored)
      if (!active.current || source !== video.srcObject || !camera.isReady()) return
      const filename = photoFilename(pose.id, at, blob.type)
      captured({ blob, filename, url: URL.createObjectURL(blob) })
    } catch (err) {
      if (active.current)
        setError(err instanceof Error ? err.message : 'Capture failed. Try taking the shot again.')
    } finally {
      taking.current = false
      if (active.current) setBusy(false)
    }
  }
  return (
    <main className="studio camera-screen">
      <header className="studio-header">
        <button className="dark-icon" aria-label="Back to pose details" onClick={back}>
          <ArrowLeft />
        </button>
        <div>
          <small>Camera</small>
          <h1>{pose.name}</h1>
        </div>
        <button
          className="dark-icon"
          disabled={busy || camera.status !== 'ready'}
          aria-label="Switch camera"
          onClick={() => {
            setError('')
            void camera.start(true)
          }}
        >
          <SwitchCamera />
        </button>
      </header>
      <div className="studio-body">
        <div className="camera-view">
          <video
            ref={camera.videoRef}
            muted
            autoPlay
            playsInline
            aria-label="Live camera preview"
            style={{ transform: camera.mirrored ? 'scaleX(-1)' : undefined }}
          />
          {overlay.visible && camera.status === 'ready' && (
            <img
              className="overlay"
              src={pose.asset}
              alt=""
              aria-hidden="true"
              style={{
                opacity: overlay.opacity / 100,
                transform: overlay.flipped ? 'scaleX(-1)' : undefined,
              }}
            />
          )}
          {camera.status !== 'ready' && (
            <div className="camera-state" role="status">
              {camera.status === 'error' ? (
                <>
                  <CameraOff />
                  <h2>Camera unavailable</h2>
                  <p>{camera.message}</p>
                  <button className="primary" onClick={() => void camera.start()}>
                    <RotateCcw size={16} />
                    Retry camera
                  </button>
                </>
              ) : (
                <>
                  <LoaderCircle className="spin" />
                  <h2>{camera.status === 'switching' ? 'Switching camera' : 'Opening camera'}</h2>
                  <p>Allow camera access if your browser asks.</p>
                </>
              )}
              <button className="text-button" onClick={gallery}>
                Return to gallery
              </button>
            </div>
          )}
        </div>
        <div className="camera-tools">
          <div className="overlay-control">
            <div className="flex items-center justify-between">
              <label htmlFor="opacity">Overlay opacity</label>
              <output htmlFor="opacity">{overlay.opacity}%</output>
            </div>
            <input
              type="range"
              id="opacity"
              min="0"
              max="100"
              value={overlay.opacity}
              onChange={(e) => setOverlay({ ...overlay, opacity: Number(e.target.value) })}
            />
            <div className="overlay-buttons">
              <button
                aria-label="Show overlay"
                aria-pressed={overlay.visible}
                onClick={() => setOverlay({ ...overlay, visible: !overlay.visible })}
              >
                {overlay.visible ? <Eye size={17} /> : <EyeOff size={17} />} Overlay{' '}
                {overlay.visible ? 'on' : 'off'}
              </button>
              <button
                aria-pressed={overlay.flipped}
                onClick={() => setOverlay({ ...overlay, flipped: !overlay.flipped })}
              >
                <FlipHorizontal2 size={17} />
                Flip pose
              </button>
            </div>
          </div>
          <div role="status" className="camera-notice">
            {error || (camera.status === 'ready' ? camera.message : '')}
          </div>
          <button
            className="shutter"
            aria-label="Capture photo"
            disabled={camera.status !== 'ready' || busy}
            onClick={() => void shutter()}
          >
            <span />
          </button>
          {error && (
            <button className="text-button" onClick={gallery}>
              Return to gallery
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
