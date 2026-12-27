import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { Box, Geo } from './geometry.ts'

const MIN = 0.08
const MAX = 1.8
export interface Insets { left: number; top: number; right: number; bottom: number }

/** Arrastar, roda do mouse e pinça. Escreve direto no DOM para não redesenhar o React a cada quadro. */
export function usePanZoom(geo: Geo, onZoomBand: (far: boolean) => void) {
  const viewport = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const view = useRef({ x: 0, y: 0, k: 0.6 })
  const raf = useRef(0)
  const far = useRef<boolean | null>(null)
  const dragged = useRef(false)
  const bounds = useRef<Box>({ x0: 0, y0: 0, x1: geo.w, y1: geo.h })
  const home = useRef(geo.home)
  const free = useRef<Insets>({ left: 0, top: 0, right: 0, bottom: 0 })

  const apply = useCallback(() => {
    const { x, y, k } = view.current
    const w = world.current
    if (!w) return
    w.style.transform = `translate(${x}px, ${y}px) scale(${k})`
    w.style.setProperty('--inv', String(Math.min(2.6, Math.max(1, 0.7 / k))))
    const el = viewport.current
    if (el) {
      // O mar é um fundo repetido que acompanha o mapa.
      el.style.backgroundPosition = `${x}px ${y}px, ${Math.round(x)}px ${Math.round(y)}px`
      el.style.backgroundSize = `${440 * k}px ${440 * k}px, 8px 8px`
      // Bússola: direção de File City a partir do centro da área livre.
      const f = free.current
      const [hx, hy] = [x + home.current.x * k, y + home.current.y * k]
      const away = hx < f.left + 20 || hx > el.clientWidth - f.right - 20 || hy < f.top + 20 || hy > el.clientHeight - f.bottom - 20
      const root = el.parentElement!
      root.dataset.city = away ? 'away' : 'here'
      root.style.setProperty('--home', `${Math.atan2(hy - (f.top + el.clientHeight - f.bottom) / 2, hx - (f.left + el.clientWidth - f.right) / 2)}rad`)
    }
    const isFar = k < 0.5
    if (isFar !== far.current) { far.current = isFar; onZoomBand(isFar) }
  }, [onZoomBand])

  const clamp = useCallback(() => {
    const el = viewport.current
    if (!el) return
    const v = view.current
    v.k = Math.min(MAX, Math.max(MIN, v.k))
    // O centro da tela nunca sai da parte visível do mapa.
    const b = bounds.current
    const lim = (pos: number, size: number, lo: number, hi: number) => Math.min(size / 2 - lo * v.k, Math.max(size / 2 - hi * v.k, pos))
    v.x = lim(v.x, el.clientWidth, b.x0, b.x1)
    v.y = lim(v.y, el.clientHeight, b.y0, b.y1)
  }, [])

  const animate = useCallback((to: { x: number; y: number; k: number }) => {
    cancelAnimationFrame(raf.current)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) {
      view.current = to; clamp(); apply(); return
    }
    const from = { ...view.current }
    const t0 = performance.now()
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 420)
      const e = 1 - (1 - p) ** 3
      view.current = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, k: from.k + (to.k - from.k) * e }
      clamp(); apply()
      if (p < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }, [apply, clamp])

  const zoomAt = useCallback((cx: number, cy: number, factor: number) => {
    cancelAnimationFrame(raf.current)
    const v = view.current
    const k = Math.min(MAX, Math.max(MIN, v.k * factor))
    v.x = cx - ((cx - v.x) * k) / v.k
    v.y = cy - ((cy - v.y) * k) / v.k
    v.k = k
    clamp(); apply()
  }, [apply, clamp])

  const zoomBy = useCallback((factor: number) => {
    const el = viewport.current!
    const v = view.current
    const k = Math.min(MAX, Math.max(MIN, v.k * factor))
    const [cx, cy] = [el.clientWidth / 2, el.clientHeight / 2]
    animate({ k, x: cx - ((cx - v.x) * k) / v.k, y: cy - ((cy - v.y) * k) / v.k })
  }, [animate])

  const flyTo = useCallback((wx: number, wy: number, inset: Insets, minK = 0.85, maxK = MAX) => {
    const el = viewport.current
    if (!el) return
    free.current = inset
    const k = Math.min(maxK, Math.max(minK, view.current.k))
    animate({ k, x: (el.clientWidth + inset.left - inset.right) / 2 - wx * k, y: (el.clientHeight + inset.top - inset.bottom) / 2 - wy * k })
  }, [animate])

  const fit = useCallback((inset: Insets, b: Box = bounds.current) => {
    const el = viewport.current!
    free.current = inset
    const w = el.clientWidth - inset.left - inset.right
    const h = el.clientHeight - inset.top - inset.bottom
    const k = Math.min(0.9, w / (b.x1 - b.x0), h / (b.y1 - b.y0))
    animate({ k, x: inset.left + w / 2 - ((b.x0 + b.x1) / 2) * k, y: inset.top + h / 2 - ((b.y0 + b.y1) / 2) * k })
  }, [animate])

  const setBounds = useCallback((b: Box, h: Geo['home']) => { bounds.current = b; home.current = h }, [])

  useEffect(() => {
    const el = viewport.current!
    const pts = new Map<number, { x: number; y: number }>()
    let start = { x: 0, y: 0 }
    const local = (e: { clientX: number; clientY: number }) => {
      const r = el.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      cancelAnimationFrame(raf.current)
      pts.set(e.pointerId, local(e))
      if (pts.size === 1) { start = local(e); dragged.current = false }
    }
    const move = (e: PointerEvent) => {
      const prev = pts.get(e.pointerId)
      if (!prev) return
      const cur = local(e)
      if (pts.size === 1) {
        if (!dragged.current && Math.hypot(cur.x - start.x, cur.y - start.y) < 5) return
        if (!dragged.current) { dragged.current = true; el.setPointerCapture(e.pointerId); el.classList.add('is-dragging') }
        view.current.x += cur.x - prev.x
        view.current.y += cur.y - prev.y
        clamp(); apply()
      } else if (pts.size === 2) {
        dragged.current = true
        const other = [...pts.entries()].find(([id]) => id !== e.pointerId)![1]
        const d0 = Math.hypot(prev.x - other.x, prev.y - other.y)
        const d1 = Math.hypot(cur.x - other.x, cur.y - other.y)
        if (d0 > 0) zoomAt((cur.x + other.x) / 2, (cur.y + other.y) / 2, d1 / d0)
      }
      pts.set(e.pointerId, cur)
    }
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId)
      if (pts.size) return
      el.classList.remove('is-dragging')
      setTimeout(() => { dragged.current = false })
    }
    // Soltar um arraste não pode abrir a tela que ficou sob o ponteiro.
    const click = (e: MouseEvent) => {
      if (dragged.current) { e.stopPropagation(); e.preventDefault(); dragged.current = false }
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const p = local(e)
      const unit = e.deltaMode === 1 ? 32 : 1
      zoomAt(p.x, p.y, Math.exp(-Math.max(-240, Math.min(240, e.deltaY * unit)) * 0.0016))
    }
    // O foco por teclado rola o contêiner. O mapa é movido por transform, então desfaz.
    const scroll = () => { el.scrollLeft = 0; el.scrollTop = 0 }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('click', click, true)
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('scroll', scroll)
    apply()
    return () => {
      cancelAnimationFrame(raf.current)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('click', click, true)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('scroll', scroll)
    }
  }, [apply, clamp, zoomAt])

  return useMemo(() => ({ viewport, world, zoomBy, flyTo, fit, setBounds }), [zoomBy, flyTo, fit, setBounds])
}
