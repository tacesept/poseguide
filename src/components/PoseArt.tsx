import type { PoseTemplate } from '../types/pose'
import { Scan } from 'lucide-react'
export function PoseArt({ pose }: { pose: PoseTemplate }) {
  return (
    <div className="pose-art" style={{ backgroundColor: pose.color }}>
      <div aria-hidden="true" className="art-frame">
        <i />
        <i />
        <i />
        <i />
      </div>
      <img src={pose.asset} alt={pose.name + ' pose illustration'} />
      <span className="frame-tag">
        <Scan size={11} />
        {pose.framing}
      </span>
    </div>
  )
}
