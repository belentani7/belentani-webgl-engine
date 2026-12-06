import { create } from 'zustand'

export type Lang = 'es' | 'pt' | 'en' | 'ca'
export type Quality = 'auto' | 'high' | 'balanced' | 'low'
export type Tier = Exclude<Quality, 'auto'>
export type Palette = 'genesis' | 'judas' | 'debt' | 'redemption' | 'omega'

export const palettes: Record<Palette, { inner: string; outer: string; signal: string; label: string }> = {
  genesis: { inner: '#f4ece6', outer: '#7aa2ff', signal: '#37e0ff', label: 'GENESIS' },
  judas: { inner: '#ffb020', outer: '#e01e37', signal: '#ff6a3d', label: 'JUDAS' },
  debt: { inner: '#ff6a3d', outer: '#8b1e37', signal: '#e01e37', label: 'DEBT' },
  redemption: { inner: '#3ddc84', outer: '#37e0ff', signal: '#f4ece6', label: 'REDEMPTION' },
  omega: { inner: '#f4ece6', outer: '#37e0ff', signal: '#e01e37', label: 'OMEGA' }
}
export const chapterPalettes: Palette[] = ['genesis', 'judas', 'debt', 'redemption']
export const tierConfig: Record<Tier,{ cap:number; dpr:number }> = {
  low: { cap: 20000, dpr: 1 }, balanced: { cap: 56000, dpr: 1.25 }, high: { cap: 100000, dpr: 1.5 }
}

const key = 'belentani.omega.v2'
const isLang = (value: unknown): value is Lang => value === 'es' || value === 'pt' || value === 'en' || value === 'ca'
const isQuality = (value: unknown): value is Quality => value === 'auto' || value === 'high' || value === 'balanced' || value === 'low'
const read = (): { lang?: Lang; quality?: Quality } => {
  try {
    if (typeof localStorage === 'undefined') return {}
    const value: unknown = JSON.parse(localStorage.getItem(key) || '{}')
    if (!value || typeof value !== 'object') return {}
    const candidate = value as Record<string, unknown>
    return {
      ...(isLang(candidate.lang) ? { lang: candidate.lang } : {}),
      ...(isQuality(candidate.quality) ? { quality: candidate.quality } : {})
    }
  } catch { return {} }
}
const saved = read()
const persist = (state: Pick<Universe, 'lang' | 'quality'>) => {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(state)) } catch { /* storage can be disabled or full */ }
}

export interface Universe {
  lang: Lang; quality: Quality; runtimeTier: Tier; fps: number; palette: Palette; chapter: number; progress: number;
  count: number; branches: number; spin: number; radius: number; chaos: number; pointSize: number;
  bloom: number; drift: number; autoOrbit: boolean; grid: boolean; ghostMode: boolean; muted: boolean;
  integrated: boolean[]; ghost: boolean[]; reducedMotion: boolean; dragging: boolean;
  set: (patch: Partial<Universe>) => void; integrate: (index: number) => void; solve: (index: number) => void;
  reset: () => void
}

export const useUniverse = create<Universe>((set, get) => ({
  lang: saved.lang || 'es', quality: saved.quality || 'balanced', runtimeTier: 'balanced', fps: 60, palette: 'judas', chapter: 0, progress: 0,
  count: 60000, branches: 5, spin: 1.15, radius: 9, chaos: 0.42, pointSize: 24,
  bloom: 1.08, drift: 0.35, autoOrbit: true, grid: false, ghostMode: false, muted: true,
  integrated: [false, false, false, false, false], ghost: [false, false, false], reducedMotion: false, dragging: false,
  set: (patch) => set((state) => {
    const next = { ...state, ...patch }
    if (patch.lang !== undefined || patch.quality !== undefined) persist({ lang: next.lang, quality: next.quality })
    return next
  }),
  integrate: (index) => set((s) => {
    if (!Number.isInteger(index) || index < 0 || index >= s.integrated.length) return s
    const integrated = [...s.integrated]; integrated[index] = true
    return { integrated, palette: integrated.every(Boolean) ? 'omega' : s.palette }
  }),
  solve: (index) => set((s) => {
    if (!Number.isInteger(index) || index < 0 || index >= s.ghost.length) return s
    const ghost = [...s.ghost]; ghost[index] = true
    return { ghost, palette: ghost.every(Boolean) || s.integrated.every(Boolean) ? 'omega' : s.palette }
  }),
  reset: () => set((s) => ({ count:60000, branches:5, spin:1.15, radius:9, chaos:.42, pointSize:24, bloom:1.08, drift:.35, autoOrbit:true, grid:false, ghostMode:false, palette:chapterPalettes[s.chapter] }))
}))
