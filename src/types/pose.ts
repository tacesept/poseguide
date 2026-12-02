export type Category =
  | 'Standing'
  | 'Casual'
  | 'Fashion'
  | 'Movement'
  | 'Portrait'
  | 'Lifestyle'
  | 'Seated'
export type Filter = 'All Poses' | Category
export interface PoseTemplate {
  id: string
  name: string
  category: Category
  description: string
  instruction: string
  framing: 'Full body' | 'Upper body' | 'Seated'
  framingTip: string
  asset: string
  color: string
}
export interface OverlaySettings {
  opacity: number
  visible: boolean
  flipped: boolean
}
export interface Photo {
  blob: Blob
  url: string
  filename: string
}
