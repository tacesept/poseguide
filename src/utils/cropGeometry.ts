export function cropGeometry(width: number, height: number) {
  if (![width, height].every((value) => Number.isSafeInteger(value) && value > 0))
    throw new RangeError('Invalid video dimensions.')
  const sw = Math.min(width, (height * 3) / 4)
  const sh = Math.min(height, (width * 4) / 3)
  const unit = Math.floor(Math.min(sw / 3, sh / 4))
  if (unit < 1) throw new RangeError('Video frame is too small.')
  return { sx: (width - sw) / 2, sy: (height - sh) / 2, sw, sh, width: unit * 3, height: unit * 4 }
}
