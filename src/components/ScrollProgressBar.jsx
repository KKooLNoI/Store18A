import { useEffect, useRef } from 'react'

export default function ScrollProgressBar() {
  const barRef = useRef(null)

  useEffect(() => {
    let rafId = 0
    const update = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const pct = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${pct})`
      }
      rafId = 0
    }
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <div className="scroll-progress-fill" ref={barRef} />
    </div>
  )
}
