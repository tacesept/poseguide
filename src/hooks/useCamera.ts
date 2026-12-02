import { useCallback, useEffect, useRef, useState } from 'react'

type Facing = 'user' | 'environment'
type Status = 'loading' | 'switching' | 'ready' | 'error'
function cameraMessage(error: unknown) {
  switch (error instanceof Error ? error.name : '') {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Camera access was denied. Allow camera access in your browser’s site settings, then try again.'
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'No compatible camera was found. Connect or enable a camera and try again.'
    case 'NotReadableError':
    case 'AbortError':
      return 'The camera is busy or unavailable. Close other apps using it and try again.'
    default:
      return 'The camera could not start. Check your camera connection and try again.'
  }
}
const interrupted = 'Your camera was interrupted. Return to this tab and retry to reconnect.'

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const generation = useRef(0)
  const detach = useRef<() => void>(() => {})
  const direction = useRef<Facing>('environment')
  const [status, setStatus] = useState<Status>('loading')
  const [message, setMessage] = useState('')
  const [mirrored, setMirrored] = useState(false)

  const release = useCallback(() => {
    generation.current++
    detach.current()
    detach.current = () => {}
    stream.current?.getTracks().forEach((track) => track.stop())
    stream.current = null
    if (videoRef.current) videoRef.current.srcObject = null
  }, [])

  const fail = useCallback(
    (reason: string) => {
      release()
      setStatus('error')
      setMessage(reason)
    },
    [release],
  )

  const start = useCallback(
    async (switching = false) => {
      const previous = direction.current
      const previousDevice = stream.current?.getVideoTracks()[0]?.getSettings?.().deviceId
      release()
      const ticket = generation.current
      setStatus(switching ? 'switching' : 'loading')
      setMessage('')
      if (!window.isSecureContext)
        return fail('Camera access needs HTTPS. Open PoseGuide over HTTPS or localhost and retry.')
      if (!navigator.mediaDevices?.getUserMedia)
        return fail(
          'Camera access is unavailable in this browser. Open PoseGuide in a camera-enabled browser and retry.',
        )

      const acquire = async (facing: Facing, exact: boolean, notice = '', deviceId?: string) => {
        const incoming = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
            facingMode: exact ? { exact: facing } : { ideal: facing },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        })
        if (ticket !== generation.current) {
          incoming.getTracks().forEach((track) => track.stop())
          return
        }
        const track = incoming.getVideoTracks()[0]
        const settings = track?.getSettings?.() ?? {}
        if (
          !track ||
          (exact &&
            ((settings.facingMode && settings.facingMode !== facing) ||
              (previousDevice && previousDevice === settings.deviceId)))
        ) {
          incoming.getTracks().forEach((t) => t.stop())
          throw new Error('Requested camera unavailable')
        }
        const video = videoRef.current
        if (!video) {
          incoming.getTracks().forEach((t) => t.stop())
          return
        }
        stream.current = incoming
        direction.current =
          settings.facingMode === 'user' || settings.facingMode === 'environment'
            ? settings.facingMode
            : facing
        setMirrored(settings.facingMode === 'user')
        setMessage(notice)
        let receivedFrame = false
        let timeout: number
        const lost = () => {
          if (ticket === generation.current) fail(interrupted)
        }
        const playbackFailed = () => {
          if (ticket === generation.current)
            fail('Video playback stopped. Retry to reopen your camera.')
        }
        const ready = () => {
          if (
            ticket !== generation.current ||
            video.paused ||
            track.muted ||
            track.readyState !== 'live'
          )
            return
          if (video.readyState >= 2 && video.videoWidth && video.videoHeight) {
            receivedFrame = true
            window.clearTimeout(timeout)
            setStatus('ready')
          }
        }
        const buffering = () => {
          if (ticket !== generation.current) return
          setStatus(switching ? 'switching' : 'loading')
          window.clearTimeout(timeout)
          timeout = window.setTimeout(playbackFailed, 15000)
        }
        // Some mobile cameras begin muted and unmute when the first frame arrives.
        const muted = () => {
          if (receivedFrame) lost()
          else buffering()
        }
        buffering()
        track.addEventListener('ended', lost)
        track.addEventListener('mute', muted)
        track.addEventListener('unmute', ready)
        incoming.addEventListener('inactive', lost)
        video.addEventListener('error', playbackFailed)
        video.addEventListener('playing', ready)
        video.addEventListener('loadeddata', ready)
        video.addEventListener('canplay', ready)
        video.addEventListener('waiting', buffering)
        video.addEventListener('pause', lost)
        detach.current = () => {
          window.clearTimeout(timeout)
          track.removeEventListener('ended', lost)
          track.removeEventListener('mute', muted)
          track.removeEventListener('unmute', ready)
          incoming.removeEventListener('inactive', lost)
          video.removeEventListener('error', playbackFailed)
          video.removeEventListener('playing', ready)
          video.removeEventListener('loadeddata', ready)
          video.removeEventListener('canplay', ready)
          video.removeEventListener('waiting', buffering)
          video.removeEventListener('pause', lost)
          video.srcObject = null
        }
        video.srcObject = incoming
        try {
          await video.play()
          if (track.readyState === 'ended') lost()
          else ready()
        } catch {
          playbackFailed()
        }
      }

      try {
        await acquire(
          switching ? (previous === 'environment' ? 'user' : 'environment') : previous,
          switching,
        )
      } catch (error) {
        if (ticket !== generation.current) return
        if (!switching) return fail(cameraMessage(error))
        try {
          await acquire(
            previous,
            false,
            'Switching cameras is unavailable. Your previous camera is active.',
            previousDevice,
          )
        } catch (restoreError) {
          if (ticket === generation.current)
            fail('Camera switch failed. ' + cameraMessage(restoreError))
        }
      }
    },
    [fail, release],
  )

  useEffect(() => {
    // A Strict Mode rehearsal cancels its queued acquisition before it can request a stream.
    let mounted = true
    queueMicrotask(() => {
      if (!mounted) return
      if (document.hidden) fail(interrupted)
      else void start()
    })
    const suspend = () => fail(interrupted)
    const visibility = () => {
      if (document.hidden) suspend()
    }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', suspend)
    return () => {
      mounted = false
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', suspend)
      release()
    }
  }, [start, release, fail])

  const isReady = () => {
    const video = videoRef.current
    const track = stream.current?.getVideoTracks()[0]
    return (
      status === 'ready' &&
      track?.readyState === 'live' &&
      !track.muted &&
      !!video &&
      !video.paused &&
      video.readyState >= 2 &&
      !!video.videoWidth &&
      !!video.videoHeight
    )
  }
  return { videoRef, status, message, mirrored, start, isReady }
}
