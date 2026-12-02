import { expect, it } from 'vitest'
import { cropGeometry } from '../../src/utils/cropGeometry'

it.each([
  [1920, 1080, { sx: 555, sy: 0, sw: 810, sh: 1080, width: 810, height: 1080 }],
  [600, 1200, { sx: 0, sy: 200, sw: 600, sh: 800, width: 600, height: 800 }],
  [600, 800, { sx: 0, sy: 0, sw: 600, sh: 800, width: 600, height: 800 }],
  [1001, 999, { sx: 125.875, sy: 0, sw: 749.25, sh: 999, width: 747, height: 996 }],
] as const)('centers a %i × %i frame', (w, h, expected) =>
  expect(cropGeometry(w, h)).toEqual(expected),
)
it.each([
  [0, 100],
  [100, 0],
  [-1, 100],
  [NaN, 400],
  [Infinity, 40],
  [2, 2],
  [300.5, 400],
])('rejects invalid dimensions %s × %s', (w, h) =>
  expect(() => cropGeometry(w, h)).toThrow(RangeError),
)
