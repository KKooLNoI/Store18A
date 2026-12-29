import { useEffect, useMemo, useRef, useState } from 'react'
import { MENU_DAYS, WEEK_DAYS } from '../data.js'
import './ScrollStage3D.css'

function getNextMenuSummary() {
  const today = new Date().getDay()
  if (MENU_DAYS.includes(today)) {
    return { open: true, text: 'วันนี้เปิดขายเมนูอาหาร! สั่งได้ตั้งแต่ 10:00 น.' }
  }
  for (let diff = 1; diff <= 7; diff++) {
    const check = (today + diff) % 7
    if (MENU_DAYS.includes(check)) {
      const dayName = WEEK_DAYS.find(w => w.d === check)?.full || ''
      return {
        open: false,
        text: `เปิดขายเมนูอาหารอีกครั้งในอีก ${diff} วัน (วัน${dayName})`,
      }
    }
  }
  return { open: false, text: 'เปิดขายทุกวันอังคารและวันพฤหัสบดี' }
}

const SCENES = [
  {
    id: 'garden',
    num: '01',
    shortLabel: 'สวนยายศรี',
    eyebrow: 'สวนผักหลังบ้าน · ซอย 18A',
    titleLine1: 'ผักสดปลอดสาร',
    titleAccent: 'เก็บเช้า ขายเช้า',
    lead: 'ปลูกเองด้วยวิธีอินทรีย์ 100% ไม่ใช้ยาฆ่าแมลง เด็ดสดจากแปลงทุกเช้า ราคาชาวบ้านเริ่มต้นเพียง ฿5–฿20',
    primaryImg: '/picture/IMG_7533.JPG',
    secondaryImg: '/picture/IMG_7535.JPG',
    imgCaption: 'ผักบุ้งสดเก็บเช้าวันนี้ · สวนยายศรี',
    floatingTag: 'อินทรีย์ 100%',
    floatingMetric: '฿5 – ฿20',
    floatingSub: 'ราคาเป็นกันเอง',
    ctaPrimary: { href: '#veggie', label: 'ดูผักสดวันนี้' },
    ctaSecondary: { href: '#menu', label: 'ดูเมนู อ.-พฤ.' },
  },
  {
    id: 'menu',
    num: '02',
    shortLabel: 'เมนู อ.-พฤ.',
    eyebrow: 'เมนูพิเศษประจำสัปดาห์',
    titleLine1: 'อาหารทำสดใหม่',
    titleAccent: 'อังคาร & พฤหัสบดี',
    lead: 'ข้าวกะเพราใบสดจากสวน ต้มยำกุ้งน้ำข้น แกงเขียวหวานไก่ ผัดไทย ส้มตำไทย และข้าวเหนียวหมูปิ้ง ปรุงสดวันต่อวันไม่ค้างคืน',
    primaryImg: 'https://images.unsplash.com/photo-1628294895950-9805252327bc?w=900&h=700&fit=crop&q=85',
    secondaryImg: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&h=500&fit=crop&q=80',
    imgCaption: 'ข้าวกะเพราหมูสับไข่ดาว · ต้มยำกุ้งน้ำข้น',
    floatingTag: 'เฉพาะ อ. / พฤ.',
    floatingMetric: '฿35 – ฿60',
    floatingSub: 'จองล่วงหน้าได้ทาง LINE',
    ctaPrimary: { href: '#menu', label: 'เลือกดูเมนูทั้งหมด' },
    ctaSecondary: { href: '#contact', label: 'จองล่วงหน้าทาง LINE' },
  },
  {
    id: 'harvest',
    num: '03',
    shortLabel: 'ภาพจากสวน',
    eyebrow: 'สดจริง ไม่แต่งภาพ',
    titleLine1: 'จากแปลงปลูก',
    titleAccent: 'สู่ครัวบ้านคุณ',
    lead: 'กะเพราหอม โหระพา พริกขี้หนู ดอกแคขาว และผักตามฤดูกาล รดน้ำดูแลเองทุกวัน ปลอดภัยทั้งเด็กและผู้ใหญ่ในครอบครัว',
    primaryImg: '/picture/IMG_7534.JPG',
    secondaryImg: '/picture/IMG_7536.JPG',
    imgCaption: 'กะเพราหอม & พริกขี้หนูสดจากสวนหลังบ้าน',
    floatingTag: 'ไม่ใช้สารเคมี',
    floatingMetric: '05:00 – 19:00',
    floatingSub: 'เปิดให้บริการทุกวัน',
    ctaPrimary: { href: '#veggie', label: 'ชมแกลเลอรีสวน 3D' },
    ctaSecondary: { href: '#contact', label: 'ดูแผนที่ร้าน' },
  },
  {
    id: 'delivery',
    num: '04',
    shortLabel: 'ส่งฟรีในหมู่บ้าน',
    eyebrow: 'บริการส่งถึงหน้าบ้าน',
    titleLine1: 'สั่งง่ายทาง LINE',
    titleAccent: 'ส่งฟรีไม่มีขั้นต่ำ',
    lead: 'ทักไลน์สั่งผักล่วงหน้าช่วงเย็น รับสดใหม่ตอนเช้า หรือจองเมนูวันอังคาร-พฤหัสบดี ส่งถึงบ้านในหมู่บ้านฟรี รองรับพร้อมเพย์ QR และเงินสด',
    primaryImg: '/picture/IMG_7538.JPG',
    secondaryImg: '/picture/IMG_7537.JPG',
    imgCaption: 'สวนหลังบ้านร้านค้าซอย 18A',
    floatingTag: 'ส่งฟรีในหมู่บ้าน',
    floatingMetric: 'พร้อมเพย์ / เงินสด',
    floatingSub: 'ตอบไวทุกวันไม่มีวันหยุด',
    ctaPrimary: { href: 'https://lin.ee/xj7q0Ih', label: 'ทักสั่งทาง LINE เลย', external: true },
    ctaSecondary: { href: '#contact', label: 'ดูเบอร์โทร & แผนที่' },
  },
]

export default function ScrollStage3D() {
  const trackRef = useRef(null)
  const sceneRefs = useRef([])
  const stageRef = useRef(null)
  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 })
  const [activeIndex, setActiveIndex] = useState(0)
  const [hasScrolled, setHasScrolled] = useState(false)

  const menuStatus = useMemo(getNextMenuSummary, [])

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let rafId = 0

    const updateFrame = () => {
      const track = trackRef.current
      if (track) {
        const rect = track.getBoundingClientRect()
        const scrollable = Math.max(track.offsetHeight - window.innerHeight, 1)
        const scrolled = Math.min(Math.max(-rect.top, 0), scrollable)
        const normalized = scrolled / scrollable // 0 -> 1
        const floatIdx = normalized * (SCENES.length - 1) // 0 -> 3

        const nearest = Math.round(floatIdx)
        setActiveIndex(prev => (prev === nearest ? prev : nearest))
        if (scrolled > 40) setHasScrolled(true)

        // Smooth pointer lerp
        const p = pointerRef.current
        p.cx += (p.tx - p.cx) * 0.08
        p.cy += (p.ty - p.cy) * 0.08

        if (stageRef.current) {
          stageRef.current.style.setProperty('--stage-progress', normalized.toFixed(4))
          stageRef.current.style.setProperty('--mx', p.cx.toFixed(3))
          stageRef.current.style.setProperty('--my', p.cy.toFixed(3))
        }

        // Apply continuous 3D depth interpolation to every scene card
        sceneRefs.current.forEach((el, idx) => {
          if (!el) return
          const delta = idx - floatIdx // 0 = active, +1 = incoming from depth, -1 = outgoing toward camera
          const absD = Math.abs(delta)

          if (prefersReduced) {
            const opacity = absD < 0.5 ? 1 : 0
            el.style.opacity = String(opacity)
            el.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none'
            el.style.transform = 'none'
            return
          }

          // Smooth opacity curve: crisp at 0, smoothly crossfading through ±0.85
          const opacity = Math.max(0, 1 - Math.pow(absD / 0.85, 1.55))
          // 3D depth travel: incoming sits deeper (-340px), active at 0, outgoing glides forward (+160px)
          const tz = delta >= 0 ? -delta * 340 : -delta * 160
          // Vertical glide
          const ty = delta * 76
          // Subtle 3D perspective turn + interactive pointer tilt
          const rotY = delta * -18 + p.cx * 6
          const rotX = delta * 8 + p.cy * -5
          const scale = delta >= 0
            ? Math.max(0.76, 1 - delta * 0.16)
            : Math.min(1.12, 1 + Math.abs(delta) * 0.08)
          const blur = absD > 0.18 ? Math.min((absD - 0.18) * 7, 5) : 0

          el.style.opacity = opacity.toFixed(3)
          el.style.pointerEvents = absD < 0.42 ? 'auto' : 'none'
          el.style.zIndex = String(10 - Math.round(absD * 5))
          el.style.filter = blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : 'none'
          el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        })
      }

      rafId = requestAnimationFrame(updateFrame)
    }

    rafId = requestAnimationFrame(updateFrame)
    return () => cancelAnimationFrame(rafId)
  }, [])

  function handlePointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    pointerRef.current.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    pointerRef.current.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2
  }

  function handlePointerLeave() {
    pointerRef.current.tx = 0
    pointerRef.current.ty = 0
  }

  function jumpToScene(index) {
    const track = trackRef.current
    if (!track) return
    const scrollable = Math.max(track.offsetHeight - window.innerHeight, 1)
    const targetY = track.offsetTop + (index / (SCENES.length - 1)) * scrollable
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }

  return (
    <section
      className="stage3d-track"
      id="home"
      ref={trackRef}
      aria-label="เรื่องราวสวนยายศรีและเมนูอาหาร อ.-พฤ. แบบ 3 มิติ"
    >
      <div
        className="stage3d-sticky"
        ref={stageRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
      >
        {/* Ambient organic depth aura */}
        <div className="stage3d-aura a1" aria-hidden="true" />
        <div className="stage3d-aura a2" aria-hidden="true" />
        <div className="stage3d-ring" aria-hidden="true" />

        {/* Live status ribbon at top of stage */}
        <div className="stage3d-top-bar wrap">
          <div className={`stage3d-live-status${menuStatus.open ? ' open' : ''}`}>
            <span>{menuStatus.open ? '🔥' : '🗓️'}</span>
            <span>{menuStatus.text}</span>
          </div>
          <div className="stage3d-counter">
            <strong>{SCENES[activeIndex].num}</strong>
            <span>/ 0{SCENES.length}</span>
          </div>
        </div>

        {/* 3D Perspective Viewport */}
        <div className="stage3d-viewport wrap">
          {SCENES.map((scene, idx) => (
            <article
              key={scene.id}
              ref={el => { sceneRefs.current[idx] = el }}
              className={`stage3d-scene${idx === activeIndex ? ' active' : ''}`}
              aria-hidden={idx !== activeIndex}
            >
              {/* Left Copy Column */}
              <div className="s3d-copy">
                <div className="s3d-eyebrow">
                  <span className="s3d-eyebrow-num">{scene.num}</span>
                  <span>{scene.eyebrow}</span>
                </div>

                {idx === 0 ? (
                  <h1 className="s3d-title">
                    <span>{scene.titleLine1}</span>
                    <span className="s3d-title-accent">{scene.titleAccent}</span>
                  </h1>
                ) : (
                  <h2 className="s3d-title">
                    <span>{scene.titleLine1}</span>
                    <span className="s3d-title-accent">{scene.titleAccent}</span>
                  </h2>
                )}

                <p className="s3d-lead">{scene.lead}</p>

                <div className="s3d-actions">
                  <a
                    href={scene.ctaPrimary.href}
                    target={scene.ctaPrimary.external ? '_blank' : undefined}
                    rel={scene.ctaPrimary.external ? 'noreferrer' : undefined}
                    className="btn btn-solid"
                  >
                    {scene.ctaPrimary.label}
                  </a>
                  <a href={scene.ctaSecondary.href} className="btn btn-ghost">
                    {scene.ctaSecondary.label}
                  </a>
                </div>
              </div>

              {/* Right Multi-Layer 3D Visual Diorama */}
              <div className="s3d-visual">
                <div className="s3d-frame-back" aria-hidden="true">
                  <img src={scene.secondaryImg} alt="" loading={idx === 0 ? 'eager' : 'lazy'} />
                </div>

                <div className="s3d-frame-main">
                  <img
                    src={scene.primaryImg}
                    alt={scene.imgCaption}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                  />
                  <div className="s3d-frame-caption">
                    <span>{scene.imgCaption}</span>
                  </div>
                </div>

                <div className="s3d-float-badge top">
                  <span>{scene.floatingTag}</span>
                </div>

                <div className="s3d-float-card bottom">
                  <div className="s3d-fc-metric">{scene.floatingMetric}</div>
                  <div className="s3d-fc-sub">{scene.floatingSub}</div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Scene Chapter Navigation Rail */}
        <div className="stage3d-rail" role="tablist" aria-label="เลือกฉาก 3 มิติ">
          {SCENES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === i}
              className={`stage3d-dot${activeIndex === i ? ' active' : ''}`}
              onClick={() => jumpToScene(i)}
            >
              <span className="s3d-dot-pip" />
              <span className="s3d-dot-label">{s.shortLabel}</span>
            </button>
          ))}
        </div>

        {/* Smooth Scroll Hint */}
        <div className={`stage3d-scroll-cue${hasScrolled ? ' subtle' : ''}`}>
          <span>เลื่อนลงเพื่อชมฉากถัดไป</span>
          <div className="s3d-cue-line">
            <span className="s3d-cue-runner" />
          </div>
        </div>
      </div>
    </section>
  )
}
