import { useRef } from 'react'

export default function TiltCard3D({
  children,
  className = '',
  style,
  maxTilt = 8,
  glare = true,
  ...rest
}) {
  const cardRef = useRef(null)

  function handleMove(e) {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    const rx = (0.5 - y) * maxTilt * 2
    const ry = (x - 0.5) * maxTilt * 2
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
    el.classList.add('is-tilting')
  }

  function handleLeave() {
    const el = cardRef.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.classList.remove('is-tilting')
  }

  return (
    <div
      ref={cardRef}
      className={`tilt3d${className ? ` ${className}` : ''}`}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...rest}
    >
      {children}
      {glare && <span className="tilt3d-glare" aria-hidden="true" />}
    </div>
  )
}
