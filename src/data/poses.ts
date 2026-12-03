import type { Filter, PoseTemplate } from '../types/pose'

export const filters: Filter[] = [
  'All Poses',
  'Standing',
  'Casual',
  'Fashion',
  'Movement',
  'Portrait',
  'Lifestyle',
  'Seated',
]
const templates: Omit<PoseTemplate, 'asset'>[] = [
  {
    id: 'natural-stand',
    name: 'Natural Stand',
    category: 'Standing',
    framing: 'Full body',
    color: '#777e65',
    description: 'An easy, balanced stance for an unhurried full-length portrait.',
    instruction:
      'Shift your weight onto one foot. Let the other knee soften and leave a little space between your arms and waist.',
    framingTip:
      'Keep the camera near waist height and leave room above your head and below your shoes.',
  },
  {
    id: 'hands-in-pockets',
    name: 'Hands in Pockets',
    category: 'Casual',
    framing: 'Full body',
    color: '#94775e',
    description: 'A relaxed everyday portrait with an easy place for your hands.',
    instruction:
      'Slip your hands loosely into your pockets, turn one shoulder toward the lens and relax your elbows.',
    framingTip: 'Include your shoes and leave breathing room around both elbows.',
  },
  {
    id: 'crossed-arms',
    name: 'Crossed Arms',
    category: 'Casual',
    framing: 'Full body',
    color: '#687c85',
    description: 'A grounded stance with a confident line across the shoulders.',
    instruction:
      'Fold your arms lightly across your chest. Drop your shoulders and turn your torso a little toward the light.',
    framingTip: 'Frame head to toe with the camera level and both elbows inside the guide.',
  },
  {
    id: 'looking-away',
    name: 'Looking Away',
    category: 'Standing',
    framing: 'Full body',
    color: '#91756f',
    description: 'A quiet profile that draws attention just beyond the frame.',
    instruction:
      'Angle your hips away from the lens, turn your head to the side and rest your gaze on a distant point.',
    framingTip: 'Leave a little extra space on the side you are looking toward.',
  },
  {
    id: 'hand-on-hip',
    name: 'Hand on Hip',
    category: 'Fashion',
    framing: 'Full body',
    color: '#7e7184',
    description: 'An angular silhouette with a defined waist and a gentle hip shift.',
    instruction:
      'Rest one hand on your hip, let your elbow open outward and move your weight to the opposite leg.',
    framingTip: 'Leave space around the lifted elbow and include the whole outfit.',
  },
  {
    id: 'walking-shot',
    name: 'Walking Shot',
    category: 'Movement',
    framing: 'Full body',
    color: '#717f72',
    description: 'A mid-stride portrait with a sense of forward movement.',
    instruction:
      'Take a small step and swing the opposite arm forward. Pause as your heel meets the ground.',
    framingTip: 'Give your leading foot space and keep both shoes in the frame.',
  },
  {
    id: 'over-the-shoulder',
    name: 'Over the Shoulder',
    category: 'Portrait',
    framing: 'Upper body',
    color: '#897968',
    description: 'A turned shoulder and backward glance create an intimate portrait.',
    instruction:
      'Turn your back partly toward the camera. Look back over your nearer shoulder and keep your neck long.',
    framingTip: 'Frame from the waist up with a little space above your hair.',
  },
  {
    id: 'relaxed-lean',
    name: 'Relaxed Lean',
    category: 'Lifestyle',
    framing: 'Full body',
    color: '#718383',
    description: 'An informal, off-center stance supported by a nearby surface.',
    instruction:
      'Rest one elbow on a stable ledge, shift your weight onto the inside foot and bend the other knee.',
    framingTip: 'Include the point of contact and leave room around your feet.',
  },
  {
    id: 'seated-casual',
    name: 'Seated Casual',
    category: 'Seated',
    framing: 'Seated',
    color: '#887666',
    description: 'A comfortable seated portrait with an open, relaxed posture.',
    instruction:
      'Sit near the edge of a steady seat, set your feet apart and lean slightly forward from your hips.',
    framingTip: 'Step back far enough to include your knees, feet and the seat.',
  },
  {
    id: 'hand-near-face',
    name: 'Hand Near Face',
    category: 'Portrait',
    framing: 'Upper body',
    color: '#78806d',
    description: 'A close portrait with a soft hand gesture that frames the face.',
    instruction:
      'Bring relaxed fingertips near your cheek. Keep the wrist soft and angle your chin slightly toward the camera.',
    framingTip: 'Keep the raised elbow inside the crop and the lens near eye level.',
  },
]
export const poses: PoseTemplate[] = templates.map((pose) => ({
  ...pose,
  asset: import.meta.env.BASE_URL + 'poses/' + pose.id + '.svg',
}))
