import { useEffect } from 'react'

export const SPRITE_FRAMES = 20
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ผักหมุนและการ์ดรูปเอียงตามการเลื่อนจอ: คนเลื่อนเป็นคนหมุน ไม่มีอะไรขยับเอง */
export function useScrollMotion(rootRef) {
  useEffect(() => {
    if (reducedMotion()) return
    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const spins = [], tilts = []
      rootRef.current?.querySelectorAll('[data-spin],[data-tilt]').forEach(el => {
        const r = el.getBoundingClientRect()
        if (r.bottom < -80 || r.top > vh + 80) return
        const at = (r.top + r.height / 2) / vh - 0.5
        ;('spin' in el.dataset ? spins : tilts).push([el, at])
      })
      spins.forEach(([el, at]) => {
        const f = ((Math.round(-at * SPRITE_FRAMES * 0.9) % SPRITE_FRAMES) + SPRITE_FRAMES) % SPRITE_FRAMES
        el.style.setProperty('--f', f)
      })
      tilts.forEach(([el, at]) => el.style.setProperty('--at', Math.max(-1, Math.min(1, at * 1.6)).toFixed(3)))
    }
    const queue = () => { raf ||= requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [rootRef])
}
