import { ArrowLeft, Camera, PersonStanding, Scan } from 'lucide-react'
import type { PoseTemplate } from '../types/pose'
import { PoseArt } from '../components/PoseArt'

export function Details({
  pose,
  back,
  usePose,
}: {
  pose: PoseTemplate
  back: () => void
  usePose: () => void
}) {
  return (
    <main className="shell details">
      <button className="back-link" onClick={back}>
        <ArrowLeft size={18} />
        Pose collection
      </button>
      <div className="details-grid">
        <PoseArt pose={pose} />
        <section className="detail-content">
          <span className="category-chip">
            <i style={{ background: pose.color }} />
            {pose.category}
          </span>
          <h1>{pose.name}</h1>
          <p className="description">{pose.description}</p>
          <div className="tip">
            <PersonStanding />
            <div>
              <h2>How to pose</h2>
              <p>{pose.instruction}</p>
            </div>
          </div>
          <div className="tip">
            <Scan />
            <div>
              <h2>{pose.framing} framing</h2>
              <p>{pose.framingTip}</p>
            </div>
          </div>
          <button className="primary" onClick={usePose}>
            <Camera size={19} />
            Use this pose
          </button>
        </section>
      </div>
    </main>
  )
}
