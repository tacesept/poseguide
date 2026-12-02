import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Gallery } from './screens/Gallery'
import { Details } from './screens/Details'
import { Camera } from './screens/Camera'
import { Preview } from './screens/Preview'
import { poses } from './data/poses'
import type { Filter, OverlaySettings, Photo } from './types/pose'

type Screen = 'gallery' | 'details' | 'camera' | 'preview'
interface Route {
  screen: Screen
  id: string
  depth: number
}
const home: Route = { screen: 'gallery', id: '', depth: 0 }
const defaults: OverlaySettings = { opacity: 50, flipped: false, visible: true }
// History entries belong to one document. A reload starts a fresh, camera-free session.
const session = String(performance.timeOrigin)
export default function App() {
  const [route, setRoute] = useState<Route>(home)
  const [filter, setFilter] = useState<Filter>('All Poses')
  const [overlay, setOverlay] = useState(defaults)
  const [photo, setPhoto] = useState<Photo | null>(null)
  const owned = useRef<Photo | null>(null)
  const discard = useCallback(() => {
    if (owned.current) URL.revokeObjectURL(owned.current.url)
    owned.current = null
    setPhoto(null)
  }, [])
  useEffect(() => {
    history.replaceState({ session, route: home }, '', location.pathname + location.search)
    const pop = (event: PopStateEvent) => {
      const next: Route = event.state?.session === session ? event.state.route : home
      if (next.screen === 'preview' && !owned.current) {
        // A discarded image cannot be restored with Forward.
        history.back()
        return
      }
      if (next.screen !== 'preview') discard()
      setRoute(next)
    }
    window.addEventListener('popstate', pop)
    return () => {
      window.removeEventListener('popstate', pop)
      if (owned.current) URL.revokeObjectURL(owned.current.url)
      owned.current = null
    }
  }, [discard])
  const pose = poses.find((p) => p.id === route.id) ?? poses[0]
  const navigate = (screen: Screen, id = route.id) => {
    const next = { screen, id, depth: route.depth + 1 }
    history.pushState({ session, route: next }, '', '#/' + id + '/' + screen)
    setRoute(next)
  }
  const gallery = () => {
    if (route.depth) history.go(-route.depth)
    else window.scrollTo(0, 0)
  }
  const back = () => history.back()
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    const title = document.querySelector<HTMLElement>('main h1')
    title?.setAttribute('tabindex', '-1')
    title?.focus({ preventScroll: true })
    document.title =
      (route.screen === 'gallery'
        ? 'Pose library'
        : route.screen === 'preview'
          ? 'Photo preview'
          : pose.name) + ' · PoseGuide'
  }, [route, pose.name])

  if (route.screen === 'camera')
    return (
      <Camera
        pose={pose}
        back={back}
        gallery={gallery}
        overlay={overlay}
        setOverlay={setOverlay}
        captured={(result) => {
          discard()
          owned.current = result
          setPhoto(result)
          navigate('preview')
        }}
      />
    )
  if (route.screen === 'preview' && photo)
    return <Preview photo={photo} pose={pose} gallery={gallery} retake={back} />
  return (
    <>
      <Header onGallery={gallery} />
      {route.screen === 'details' ? (
        <Details pose={pose} back={back} usePose={() => navigate('camera')} />
      ) : (
        <Gallery
          filter={filter}
          setFilter={setFilter}
          select={(selected) => {
            setOverlay(defaults)
            navigate('details', selected.id)
          }}
        />
      )}
      <Footer />
    </>
  )
}
