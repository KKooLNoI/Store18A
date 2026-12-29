import { useEffect, useRef, useState } from 'react'
import { Group, Vector3 } from 'three'
import { createBasket, createModel } from '../three/models.js'
import { createStage } from '../three/stage.js'
import { baht } from './shop.js'
import { reducedMotion } from './scrollMotion.js'

/* ตำแหน่งเป็นสัดส่วนของพื้นที่ hero [x, y, เอียง] */
const WIDE = [[0.12, 0.25, 0.2], [0.88, 0.25, -0.2], [0.23, 0.6, -0.25], [0.77, 0.6, 0.25], [0.085, 0.71, 0.1], [0.915, 0.71, -0.1]]
const TALL = [[0.19, 0.54, 0.15], [0.81, 0.54, -0.15], [0.16, 0.78, -0.12], [0.84, 0.78, 0.12]]
/* ช่องวางผักในตะกร้า ล่างขึ้นบน */
const SLOTS = [
  [-0.5, 0.15, 0.3], [0.5, 0.15, 0.3], [0, 0.2, -0.4], [0, 0.45, 0.45], [-0.62, 0.6, -0.15], [0.62, 0.6, -0.15],
  [-0.25, 0.85, 0.15], [0.32, 0.9, 0.1], [0, 1.1, -0.2],
]
const ease = t => 1 - (1 - t) ** 3

export default function Hero3D({ items, lines, onPick }) {
  const canvasRef = useRef(null)
  const chipRefs = useRef([])
  const api = useRef(null)
  const [failed, setFailed] = useState(false)
  const ids = items.map(i => `${i.key}=${i.model}`).join('|')

  useEffect(() => {
    const canvas = canvasRef.current
    let st
    try {
      st = createStage(canvas, { fov: 28, dpr: Math.min(window.devicePixelRatio || 1, 1.75) })
    } catch {
      setFailed(true) // เครื่องไม่รองรับ WebGL ยังสั่งจากรายการด้านล่างได้
      return
    }
    const { renderer, scene, camera } = st
    const still = reducedMotion()
    camera.position.set(0, 0, 20)

    const basket = new Group()
    basket.add(createBasket())
    const pile = new Group()
    basket.add(pile)
    scene.add(basket)

    const toys = items.map((it, i) => {
      const g = createModel(it.model)
      scene.add(g)
      return { g, key: it.key, phase: i * 1.3, spin: 0, home: new Vector3(), scale: 1, tilt: 0 }
    })

    let W = 1, H = 1, unit = 1, visible = true, raf = 0, last = 0, clock = 0, squash = 1
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const dropped = [] // { key, g, slot, t, from }

    const toWorld = (x, y, out) => out.set((x - 0.5) * W * unit, (0.5 - y) * H * unit, 0)

    function layout() {
      const r = canvas.parentElement.getBoundingClientRect()
      W = r.width; H = r.height
      renderer.setSize(W, H, false)
      camera.aspect = W / H
      camera.updateProjectionMatrix()
      unit = (2 * 20 * Math.tan((camera.fov * Math.PI) / 360)) / H // หน่วยโลกต่อ 1px
      const wide = W > 860
      const spots = wide ? WIDE : TALL
      const px = wide ? Math.min(215, H * 0.27) : Math.min(125, H * 0.155)
      toys.forEach((t, i) => {
        const s = spots[i]
        t.g.visible = Boolean(s)
        const chip = chipRefs.current[i]
        if (chip) chip.style.display = s ? '' : 'none'
        if (!s) return
        toWorld(s[0], s[1], t.home)
        t.tilt = s[2]
        t.scale = (px * unit) / 2
        if (chip) chip.style.transform = `translate(-50%,0) translate(${s[0] * W}px,${s[1] * H + px * 0.46}px)`
      })
      toWorld(0.5, wide ? 0.89 : 0.82, basket.position)
      basket.scale.setScalar(((wide ? Math.min(310, H * 0.36) : 185) * unit) / 2.7)
      basket.rotation.x = 0.3
      draw(0)
    }

    function placeDropped(d) {
      const [x, y, z] = SLOTS[d.slot]
      const k = ease(Math.min(1, d.t / 0.75))
      const s0 = d.fromScale / basket.scale.x
      const s = s0 + (0.52 - s0) * k
      d.g.position.set(d.from.x + (x - d.from.x) * k, d.from.y + (y - d.from.y) * k + Math.sin(Math.PI * k) * 2.1, d.from.z + (z - d.from.z) * k)
      d.g.rotation.set(0.15 * k, k * Math.PI * 2 + d.slot * 1.7, (d.slot % 2 ? -0.35 : 0.35) * k)
      d.g.scale.setScalar(s)
    }

    function draw(dt) {
      clock += dt
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5)
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5)
      toys.forEach((t, i) => {
        t.spin *= Math.exp(-dt * 2.2)
        t.turn = (t.turn ?? 0) + dt * (0.35 + t.spin)
        t.g.position.set(t.home.x + pointer.x * 0.22 * (1 + (i % 3) * 0.5), t.home.y + Math.sin(clock * 1.3 + t.phase) * 0.12 - pointer.y * 0.16, 0)
        t.g.rotation.set(0.12 + pointer.y * 0.25, t.turn + t.phase + pointer.x * 0.5, t.tilt)
        t.g.scale.setScalar(t.scale)
      })
      dropped.forEach(d => {
        const before = d.t
        d.t += dt
        if (before < 0.7 && d.t >= 0.7) squash = 0.86
        placeDropped(d)
      })
      squash += (1 - squash) * Math.min(1, dt * 9)
      basket.children[0].scale.set(2 - squash, squash, 2 - squash)
      basket.rotation.y = pointer.x * 0.35 + (still ? 0.3 : Math.sin(clock * 0.5) * 0.18)
      renderer.render(scene, camera)
    }

    function loop(now) {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      draw(dt)
      start()
    }
    function start() {
      if (!raf && visible && !still && !document.hidden) raf = requestAnimationFrame(loop)
    }
    function resume() { last = performance.now(); start() }

    /* ให้ของในตะกร้า 3D ตรงกับตะกร้าจริงเสมอ ไม่ว่าจะกดจากตรงไหนของหน้า */
    let first = true
    function sync(want) {
      const count = {}
      want.forEach(w => { count[w.key] = (count[w.key] ?? 0) + 1 })
      for (let i = dropped.length - 1; i >= 0; i--) {
        const d = dropped[i]
        if (count[d.key] > 0) count[d.key]--
        else { pile.remove(d.g); dropped.splice(i, 1) }
      }
      want.forEach(w => {
        if (!(count[w.key] > 0)) return
        count[w.key]--
        const slot = SLOTS.findIndex((_, i) => !dropped.some(d => d.slot === i))
        if (slot < 0) return
        const g = createModel(w.model)
        const toy = toys.find(t => t.key === w.key && t.g.visible)
        basket.updateMatrixWorld(true)
        const from = toy ? pile.worldToLocal(toy.g.position.clone()) : new Vector3(0, 4.5, 0)
        if (toy) toy.spin = 9
        const d = { key: w.key, g, slot, t: first || still ? 9 : 0, from, fromScale: toy ? toy.scale : basket.scale.x * 0.52 }
        pile.add(g)
        dropped.push(d)
        placeDropped(d)
      })
      first = false
      if (still) draw(0)
    }

    const move = e => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) resume() })
    const ro = new ResizeObserver(layout)
    io.observe(canvas)
    ro.observe(canvas.parentElement)
    if (!still) window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('visibilitychange', resume)
    layout()
    resume()
    canvas.classList.add('ready')
    api.current = { sync, spin: i => { toys[i].spin = 5 } }

    return () => {
      api.current = null
      cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', resume)
      st.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids])

  useEffect(() => {
    // วนทีละรอบ ของหลายอย่างจะได้โผล่ในตะกร้าครบทุกชนิดก่อนช่องเต็ม
    const units = []
    for (let n = 0; units.length < SLOTS.length && lines.some(l => l.qty > n); n++) {
      lines.forEach(l => { if (l.qty > n && units.length < SLOTS.length) units.push({ key: l.key, model: l.model }) })
    }
    api.current?.sync(units)
  }, [lines, ids])

  if (failed) return null
  return (
    <div className="sf-stage">
      <canvas ref={canvasRef} aria-hidden="true" />
      {items.map((it, i) => (
        <button key={it.key} type="button" className="sf-chip" ref={el => { chipRefs.current[i] = el }}
          onPointerEnter={() => api.current?.spin(i)} onClick={() => onPick(it)}
          aria-label={`ใส่ตะกร้า ${it.name} ${baht(it.price)} บาท`}>
          {it.name} <b>{baht(it.price)}฿</b>
        </button>
      ))}
    </div>
  )
}
