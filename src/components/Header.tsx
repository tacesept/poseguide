import { Aperture, BookOpen, CircleHelp, X, Camera, ScanLine, Download } from 'lucide-react'
import { useRef } from 'react'

export function Header({ onGallery }: { onGallery: () => void }) {
  const help = useRef<HTMLDialogElement>(null)
  return (
    <header className="site-header">
      <div className="shell header-row">
        <button className="brand" onClick={onGallery} aria-label="PoseGuide home">
          <span className="brand-mark">
            <Aperture size={27} />
          </span>
          PoseGuide
        </button>
        <nav aria-label="Main navigation" className="flex items-center header-nav">
          <button onClick={onGallery} className="library-nav">
            <BookOpen size={17} />
            Pose library
          </button>
          <button onClick={() => help.current?.showModal()}>
            <CircleHelp size={17} />
            How to use
          </button>
        </nav>
      </div>
      <dialog
        ref={help}
        className="help-dialog"
        aria-labelledby="help-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) help.current?.close()
        }}
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="brand-mark">
              <Aperture />
            </span>
            <button
              autoFocus
              className="icon-button"
              aria-label="Close guide"
              onClick={() => help.current?.close()}
            >
              <X />
            </button>
          </div>
          <h2 id="help-title">How to use PoseGuide</h2>
          <p>
            <ScanLine />
            Choose a pose and read its framing tip.
          </p>
          <p>
            <Camera />
            Tap Use this pose, allow camera access and line up with the guide.
          </p>
          <p>
            <Download />
            Take your shot and download the clean photo. Photos stay on your device.
          </p>
        </div>
      </dialog>
    </header>
  )
}
