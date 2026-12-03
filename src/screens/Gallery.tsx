import { Aperture, LayoutGrid } from 'lucide-react'
import { filters, poses } from '../data/poses'
import { PoseArt } from '../components/PoseArt'
import type { Filter, PoseTemplate } from '../types/pose'

export function Gallery({
  filter,
  setFilter,
  select,
}: {
  filter: Filter
  setFilter: (f: Filter) => void
  select: (p: PoseTemplate) => void
}) {
  const shown = poses.filter((p) => filter === 'All Poses' || p.category === filter)
  return (
    <main className="shell gallery">
      <section className="hero" aria-labelledby="gallery-title">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="short-rule" />
            Photography field guide
          </div>
          <h1 id="gallery-title">
            Find your pose<span>.</span>
          </h1>
          <p>Pick a pose, line up with the guide, and capture your shot.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="blueprint" />
          <img src={import.meta.env.BASE_URL + 'camera-study.svg'} alt="" />
          <span className="aspect-note">3:4</span>
        </div>
      </section>
      <section aria-labelledby="collection-title" className="collection">
        <div className="collection-heading">
          <h2 id="collection-title">Pose collection</h2>
          <span className="count-label" role="status">
            {shown.length} {shown.length === 1 ? 'pose' : 'poses'}
          </span>
        </div>
        <div aria-label="Pose categories" className="filters">
          {filters.map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={f === filter}>
              {f === 'All Poses' && <LayoutGrid size={15} />} {f}
            </button>
          ))}
        </div>
        <div className="pose-grid">
          {shown.map((pose) => (
            <button
              key={pose.id}
              className="pose-card"
              onClick={() => select(pose)}
              aria-label={'View ' + pose.name}
            >
              <PoseArt pose={pose} />
              <div className="card-copy">
                <span className="card-category">
                  <i style={{ background: pose.color }} />
                  {pose.category}
                </span>
                <h3>{pose.name}</h3>
              </div>
            </button>
          ))}
        </div>
      </section>
      <div className="gallery-signoff">
        <Aperture size={16} /> Find your pose. Frame your shot.
      </div>
    </main>
  )
}
