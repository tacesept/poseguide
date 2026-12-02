import { ArrowLeft, Download, ExternalLink, Grid2X2, RotateCcw } from 'lucide-react'
import type { Photo, PoseTemplate } from '../types/pose'
import { downloadPhoto } from '../utils/downloadPhoto'
export function Preview({
  photo,
  pose,
  retake,
  gallery,
}: {
  photo: Photo
  pose: PoseTemplate
  retake: () => void
  gallery: () => void
}) {
  return (
    <main className="studio preview-screen">
      <header className="studio-header">
        <button className="dark-icon" aria-label="Back to camera" onClick={retake}>
          <ArrowLeft />
        </button>
        <div>
          <small>{pose.name}</small>
          <h1>Photo preview</h1>
        </div>
        <span />
      </header>
      <div className="studio-body">
        <img className="result-photo" src={photo.url} alt={'Captured photo using ' + pose.name} />
        <div className="preview-tools">
          <button className="primary" onClick={() => downloadPhoto(photo)}>
            <Download size={19} />
            Download photo
          </button>
          <button className="secondary" onClick={retake}>
            <RotateCcw size={18} />
            Retake
          </button>
          <button className="secondary" onClick={gallery}>
            <Grid2X2 size={18} />
            Choose another pose
          </button>
          <a className="text-button" href={photo.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={15} />
            Open image
          </a>
        </div>
      </div>
    </main>
  )
}
