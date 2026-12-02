import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { filters, poses } from '../../src/data/poses'

describe('pose library', () => {
  it('has the complete collection in display order with unique IDs', () => {
    expect(poses.map((p) => p.name)).toEqual([
      'Natural Stand',
      'Hands in Pockets',
      'Crossed Arms',
      'Looking Away',
      'Hand on Hip',
      'Walking Shot',
      'Over the Shoulder',
      'Relaxed Lean',
      'Seated Casual',
      'Hand Near Face',
    ])
    expect(new Set(poses.map((p) => p.id)).size).toBe(10)
    expect(readdirSync('public/poses').filter((file) => file.endsWith('.svg'))).toHaveLength(10)
  })
  it.each(poses)('has local artwork and complete guidance for $name', (pose) => {
    expect(filters).toContain(pose.category)
    expect(pose.asset).toBe('/poses/' + pose.id + '.svg')
    for (const field of [pose.description, pose.instruction, pose.framingTip])
      expect(field.length).toBeGreaterThan(20)
    const svg = readFileSync('public' + pose.asset, 'utf8')
    expect(svg).toMatch(/viewBox="0 0 300 400"/)
    expect(svg).toMatch(/<path\b/)
    expect(svg).not.toMatch(/<image\b|<script\b/)
  })
})
