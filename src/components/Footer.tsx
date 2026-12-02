import { ShieldCheck } from 'lucide-react'
export function Footer() {
  return (
    <footer className="shell footer">
      <span>
        <ShieldCheck size={16} /> Photos stay on your device and are never uploaded.
      </span>
      <span>PoseGuide · v1.0</span>
    </footer>
  )
}
