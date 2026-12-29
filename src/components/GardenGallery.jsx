import { useRef, useState } from 'react'
import { GARDEN_PHOTOS } from '../data.js'
import { useScrollReveal } from '../hooks/useScrollReveal.js'
import './GardenGallery.css'

const TAGS = ['สดทุกเช้า', 'ปลูกเอง', 'อินทรีย์', 'ไม่ใช้สาร', 'สดจากสวน', 'หลังบ้าน']

export default function GardenGallery() {
  const { ref, visible } = useScrollReveal()
  const [focusIdx, setFocusIdx] = useState(0)
  const [lightboxIdx, setLightboxIdx] = useState(null)
  const dragStartRef = useRef(null)

  const total = GARDEN_PHOTOS.length

  function step(delta) {
    setFocusIdx(prev => (prev + delta + total) % total)
  }

  function handlePointerDown(e) {
    dragStartRef.current = e.clientX
  }

  function handlePointerUp(e) {
    if (dragStartRef.current == null) return
    const dx = e.clientX - dragStartRef.current
    dragStartRef.current = null
    if (dx > 45) step(-1)
    else if (dx < -45) step(1)
  }

  function getOffset(i) {
    let diff = i - focusIdx
    if (diff > total / 2) diff -= total
    if (diff < -total / 2) diff += total
    return diff
  }

  return (
    <div className="garden-gallery" ref={ref}>
      {/* Header */}
      <div className={`gg-header reveal${visible ? ' visible' : ''}`}>
        <div>
          <div className="gg-eyebrow">
            <span className="gg-eyebrow-line" />
            สวนยายศรี · 3D GALLERY
            <span className="gg-eyebrow-line" />
          </div>
          <h3 className="gg-title">📸 ภาพจากสวนของเราจริง ๆ</h3>
          <p className="gg-sub">ลากซ้าย-ขวา หรือแตะที่ภาพเพื่อหมุนดูแบบ 3 มิติ และกดภาพตรงกลางเพื่อขยายใหญ่</p>
        </div>
        <div className="gg-controls">
          <button
            type="button"
            className="gg-arrow-btn"
            onClick={() => step(-1)}
            aria-label="ภาพก่อนหน้า"
          >
            ‹
          </button>
          <span className="gg-counter">
            <strong>{focusIdx + 1}</strong> / {total}
          </span>
          <button
            type="button"
            className="gg-arrow-btn"
            onClick={() => step(1)}
            aria-label="ภาพถัดไป"
          >
            ›
          </button>
        </div>
      </div>

      {/* 3D Coverflow Stage */}
      <div
        className={`gg-stage3d reveal scale${visible ? ' visible' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div className="gg-track3d">
          {GARDEN_PHOTOS.map((p, i) => {
            const offset = getOffset(i)
            const abs = Math.abs(offset)
            const isCenter = offset === 0
            const isVisible = abs <= 2

            const tx = offset * 245
            const tz = isCenter ? 70 : -abs * 110
            const ry = isCenter ? 0 : offset > 0 ? -32 : 32
            const sc = isCenter ? 1 : Math.max(0.74, 1 - abs * 0.14)
            const op = !isVisible ? 0 : isCenter ? 1 : Math.max(0.35, 1 - abs * 0.3)

            return (
              <button
                key={p.img}
                type="button"
                className={`gg-card3d${isCenter ? ' active' : ''}`}
                style={{
                  transform: `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${sc})`,
                  opacity: op,
                  zIndex: 10 - abs,
                  pointerEvents: isVisible ? 'auto' : 'none',
                }}
                onClick={() => {
                  if (isCenter) setLightboxIdx(i)
                  else setFocusIdx(i)
                }}
                aria-label={isCenter ? `ขยายรูป: ${p.label}` : `เลื่อนไปที่รูป: ${p.label}`}
              >
                <img
                  src={p.img}
                  alt={p.label}
                  className="gg-img"
                  loading={i < 3 ? 'eager' : 'lazy'}
                  draggable="false"
                />
                <div className="gg-card-overlay">
                  <span className="gg-tag">{TAGS[i]}</span>
                  <div className="gg-label-wrap">
                    <span className="gg-label">{p.label}</span>
                    {isCenter && <span className="gg-zoom-pill">🔍 แตะเพื่อขยาย</span>}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Pagination Dots */}
      <div className="gg-dots" role="tablist" aria-label="เลือกภาพสวน">
        {GARDEN_PHOTOS.map((p, i) => (
          <button
            key={p.img}
            type="button"
            role="tab"
            aria-selected={focusIdx === i}
            className={`gg-dot${focusIdx === i ? ' active' : ''}`}
            onClick={() => setFocusIdx(i)}
            aria-label={p.label}
          />
        ))}
      </div>

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <div className="gg-lightbox" onClick={() => setLightboxIdx(null)}>
          <button
            type="button"
            className="gg-lb-close"
            onClick={() => setLightboxIdx(null)}
            aria-label="ปิด"
          >
            ✕
          </button>
          <button
            type="button"
            className="gg-lb-nav prev"
            onClick={e => {
              e.stopPropagation()
              setLightboxIdx(v => (v - 1 + total) % total)
            }}
            aria-label="ก่อนหน้า"
          >
            ‹
          </button>
          <div className="gg-lb-inner" onClick={e => e.stopPropagation()}>
            <img
              src={GARDEN_PHOTOS[lightboxIdx].img}
              alt={GARDEN_PHOTOS[lightboxIdx].label}
              className="gg-lb-img"
            />
            <div className="gg-lb-footer">
              <span className="gg-lb-label">{GARDEN_PHOTOS[lightboxIdx].label}</span>
              <span className="gg-lb-counter">
                {lightboxIdx + 1} / {total}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="gg-lb-nav next"
            onClick={e => {
              e.stopPropagation()
              setLightboxIdx(v => (v + 1) % total)
            }}
            aria-label="ถัดไป"
          >
            ›
          </button>
        </div>
      )}
    </div>
  )
}
