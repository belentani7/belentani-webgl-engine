import { beforeEach, describe, expect, it } from 'vitest'
import { useUniverse } from './state'

const defaults = {
  lang: 'es' as const,
  quality: 'balanced' as const,
  palette: 'judas' as const,
  chapter: 0,
  progress: 0,
  count: 60000,
  branches: 5,
  spin: 1.15,
  radius: 9,
  chaos: 0.42,
  pointSize: 24,
  bloom: 1.08,
  drift: 0.35,
  autoOrbit: true,
  grid: false,
  ghostMode: false,
  muted: true,
  integrated: [false, false, false, false, false],
  ghost: [false, false, false],
  reducedMotion: false,
  dragging: false,
  runtimeTier: 'balanced' as const,
  fps: 60
}

beforeEach(() => {
  localStorage.clear()
  useUniverse.setState(defaults)
})

describe('universe state', () => {
  it('persists only supported language and quality preferences', () => {
    useUniverse.getState().set({ lang: 'ca', quality: 'auto' })
    expect(JSON.parse(localStorage.getItem('belentani.omega.v2') || '{}')).toEqual({ lang: 'ca', quality: 'auto' })
  })

  it('moves to omega only when all five pentada nodes are integrated', () => {
    for (let index = 0; index < 4; index++) useUniverse.getState().integrate(index)
    expect(useUniverse.getState().palette).toBe('judas')
    useUniverse.getState().integrate(4)
    expect(useUniverse.getState().palette).toBe('omega')
    expect(useUniverse.getState().integrated).toEqual([true, true, true, true, true])
  })

  it('moves to omega when the three ghost challenges are solved', () => {
    useUniverse.getState().solve(0)
    useUniverse.getState().solve(1)
    expect(useUniverse.getState().palette).toBe('judas')
    useUniverse.getState().solve(2)
    expect(useUniverse.getState().palette).toBe('omega')
  })

  it('ignores invalid challenge indexes instead of extending the arrays', () => {
    const before = useUniverse.getState().integrated
    useUniverse.getState().integrate(99)
    useUniverse.getState().integrate(-1)
    useUniverse.getState().solve(3)
    expect(useUniverse.getState().integrated).toEqual(before)
    expect(useUniverse.getState().ghost).toHaveLength(3)
  })

  it('resets tuning controls without erasing progress or preferences', () => {
    useUniverse.getState().set({ lang: 'en', quality: 'high', count: 90000, integrated: [true, false, false, false, false] })
    useUniverse.getState().reset()
    expect(useUniverse.getState().count).toBe(60000)
    expect(useUniverse.getState().lang).toBe('en')
    expect(useUniverse.getState().integrated[0]).toBe(true)
  })
})
