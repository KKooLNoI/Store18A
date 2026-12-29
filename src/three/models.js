/* โมเดลผักแบบของเล่นพองๆ ปั้นด้วยโค้ดทั้งหมด (ไม่มีไฟล์ .glb ให้โหลด)
   ทุกตัวสูงราว 2 หน่วย จุดศูนย์กลางอยู่ที่ 0,0,0 */
import {
  Box3, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, Group, LatheGeometry, Mesh,
  MeshStandardMaterial, Object3D, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, DoubleSide,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const mats = new Map()
function mat(color, rough = 0.32, side) {
  const key = `${color}|${rough}|${side}`
  if (!mats.has(key)) {
    mats.set(key, new MeshStandardMaterial({ color: new Color(color), roughness: rough, metalness: 0, ...(side ? { side } : {}) }))
  }
  return mats.get(key)
}

/* สุ่มแบบคงที่ เพื่อให้โมเดลหน้าตาเหมือนเดิมทุกครั้ง */
function rng(seed) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/* รวม mesh ที่ใช้วัสดุเดียวกันเป็นชิ้นเดียว ลดภาระมือถือ */
function bake(group) {
  group.updateMatrixWorld(true)
  const by = new Map()
  group.traverse(o => {
    if (!o.isMesh) return
    let g = o.geometry.clone().applyMatrix4(o.matrixWorld)
    if (g.index) g = g.toNonIndexed()
    const list = by.get(o.material) ?? []
    list.push(g)
    by.set(o.material, list)
  })
  const out = new Group()
  for (const [m, list] of by) out.add(new Mesh(mergeGeometries(list), m))
  return out
}

function put(parent, geo, material, { p = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) {
  const m = new Mesh(geo, material)
  m.position.set(...p)
  m.rotation.set(...r)
  Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s)
  parent.add(m)
  return m
}

const tube = (pts, r, seg = 20) => new TubeGeometry(new CatmullRomCurve3(pts.map(p => new Vector3(...p))), seg, r, 9)

/* ใบไม้พองๆ โคนอยู่ที่ 0 ปลายชี้ขึ้น +y */
function leaf({ len = 1, wid = 0.4, thick = 0.09, bend = 0.3, fold = 0.25, peak = 0.4, wave = 0 }) {
  const g = new SphereGeometry(1, 18, 20)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const t = (y + 1) / 2
    const ring = Math.sqrt(Math.max(1e-6, 1 - y * y))
    const k = Math.log(0.5) / Math.log(peak)
    const w = Math.pow(Math.sin(Math.PI * Math.pow(Math.min(Math.max(t, 0.0001), 0.9999), k)), 0.8)
    const nx = (x / ring) * w
    const edge = Math.abs(nx)
    pos.setXYZ(i,
      nx * wid,
      t * len,
      (z / ring) * w * thick * (1 - 0.35 * edge) + edge * fold * wid - bend * t * t * len + Math.sin(t * 16) * edge * wave)
  }
  g.computeVertexNormals()
  return g
}

function band(parent, y, r, color = '#ff4fa3') {
  put(parent, new TorusGeometry(r, 0.055, 10, 28), mat(color), { p: [0, y, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 1.9] })
}

/* มัดผัก: ก้านหลายก้านแผ่ออกจากมัด แต่ละก้านมีใบ */
function bunch({ seed, stems, stemColor, stemR, leafColors, leafOpts, perStem, spread, topH = 0.55, bandColor }) {
  const g = new Group(), rand = rng(seed)
  for (let i = 0; i < stems; i++) {
    const a = (i / stems) * Math.PI * 2 + rand() * 0.5
    const out = spread * (0.45 + 0.55 * rand())
    const h = topH + rand() * 0.25
    const cx = Math.cos(a), cz = Math.sin(a)
    const pts = [[cx * 0.17, -1.05, cz * 0.17], [cx * 0.09, -0.45, cz * 0.09], [cx * out * 0.45, 0.1, cz * out * 0.45], [cx * out, h, cz * out]]
    put(g, tube(pts, stemR), mat(stemColor))
    put(g, new SphereGeometry(stemR, 10, 8), mat(stemColor), { p: pts[0] })
    const curve = new CatmullRomCurve3(pts.map(p => new Vector3(...p)))
    for (let l = 0; l < perStem; l++) {
      const u = perStem === 1 ? 1 : 0.58 + 0.42 * (l / (perStem - 1))
      const at = curve.getPoint(u)
      const o = new Object3D()
      o.position.copy(at)
      const last = l === perStem - 1
      o.rotation.set(0, -a + Math.PI / 2 + (last ? 0 : (l % 2 ? 1.25 : -1.25) + rand() * 0.4), 0)
      const inner = new Object3D()
      inner.rotation.x = last ? 0.32 + rand() * 0.25 : 0.85 + rand() * 0.3
      const sc = 0.82 + rand() * 0.35
      inner.scale.setScalar(sc)
      inner.add(new Mesh(leaf(leafOpts), mat(leafColors[Math.floor(rand() * leafColors.length)])))
      o.add(inner)
      g.add(o)
    }
  }
  band(g, -0.45, 0.17 + stemR, bandColor)
  return g
}

const builders = {
  morningglory: () => bunch({
    seed: 11, stems: 9, stemColor: '#a8e05a', stemR: 0.055, leafColors: ['#3fc24d', '#5bd455', '#2fae4a'],
    leafOpts: { len: 0.82, wid: 0.15, thick: 0.05, bend: 0.4, fold: 0.3, peak: 0.28 }, perStem: 4, spread: 0.6, topH: 0.35,
  }),
  basil: () => bunch({
    seed: 5, stems: 5, stemColor: '#8fcf4c', stemR: 0.05, leafColors: ['#2fb457', '#45c661', '#249c4c'],
    leafOpts: { len: 0.6, wid: 0.25, thick: 0.08, bend: 0.3, fold: 0.35, peak: 0.42, wave: 0.03 }, perStem: 5, spread: 0.55, topH: 0.35, bandColor: '#ffd53d',
  }),
  thaibasil: () => {
    const g = bunch({
      seed: 23, stems: 5, stemColor: '#8a3fb0', stemR: 0.05, leafColors: ['#23a35a', '#2fb866', '#1a8f50'],
      leafOpts: { len: 0.62, wid: 0.19, thick: 0.08, bend: 0.25, fold: 0.3, peak: 0.4 }, perStem: 5, spread: 0.55, topH: 0.3, bandColor: '#ffd53d',
    })
    for (const [x, z, h] of [[0, 0, 1.0], [0.24, 0.12, 0.8], [-0.2, 0.16, 0.86]]) {
      put(g, tube([[x * 0.5, 0, z * 0.5], [x, h - 0.35, z]], 0.035), mat('#8a3fb0'))
      for (let i = 0; i < 5; i++) put(g, new SphereGeometry(0.115 - i * 0.015, 12, 10), mat(i % 2 ? '#b45be0' : '#9a45cc'), { p: [x, h - 0.35 + i * 0.12, z] })
    }
    return g
  },
  kale: () => bunch({
    seed: 42, stems: 6, stemColor: '#c4ec8d', stemR: 0.1, leafColors: ['#1fa564', '#2bb873', '#178f55'],
    leafOpts: { len: 1.0, wid: 0.46, thick: 0.09, bend: 0.42, fold: 0.25, peak: 0.5, wave: 0.05 }, perStem: 2, spread: 0.42, topH: 0.2,
  }),
  chili: () => {
    const g = new Group()
    const one = (color, r, p, s) => {
      const c = new Group()
      const geo = new CapsuleGeometry(0.27, 1.25, 12, 22, 24)
      const pos = geo.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i), t = Math.min(1, Math.max(0, (0.9 - y) / 1.8))
        const k = 1 - 0.86 * Math.pow(t, 1.8)
        pos.setXYZ(i, pos.getX(i) * k + 0.5 * t * t, y, pos.getZ(i) * k)
      }
      geo.computeVertexNormals()
      put(c, geo, mat(color, 0.16))
      put(c, new SphereGeometry(0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3fbf4e'), { p: [0, 0.68, 0], s: [1, 0.85, 1] })
      put(c, tube([[0, 0.88, 0], [-0.03, 1.08, 0], [-0.16, 1.28, 0]], 0.06), mat('#3fbf4e'))
      c.rotation.set(...r); c.position.set(...p); c.scale.setScalar(s)
      g.add(c)
    }
    one('#ff2d3d', [0, 0.2, 0.25], [-0.4, 0.02, 0.12], 0.86)
    one('#ff4326', [0.1, 2.6, -0.32], [0.42, 0.0, 0.05], 0.84)
    one('#4fd04a', [-0.15, 1.3, 0.05], [0.05, -0.1, -0.42], 0.74)
    return g
  },
  tomato: () => {
    const g = new Group()
    const geo = new SphereGeometry(0.98, 48, 32)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
      const a = Math.atan2(z, x), pole = Math.abs(y)
      const k = 1 + 0.045 * Math.cos(a * 6) * (0.4 + 0.6 * pole)
      const dent = y > 0 ? 0.26 * Math.exp(-(x * x + z * z) * 9) : 0.1 * -Math.exp(-(x * x + z * z) * 9)
      pos.setXYZ(i, x * k, y * 0.83 - dent, z * k)
    }
    geo.computeVertexNormals()
    put(g, geo, mat('#ff3b30', 0.14))
    for (let i = 0; i < 6; i++) {
      const o = new Object3D()
      o.rotation.y = (i / 6) * Math.PI * 2
      o.position.y = 0.62
      put(o, leaf({ len: 0.62, wid: 0.12, thick: 0.05, bend: 0.35, fold: 0.1, peak: 0.35 }), mat('#3cc552'), { r: [1.2, 0, 0] })
      g.add(o)
    }
    put(g, tube([[0, 0.58, 0], [0.02, 0.82, 0], [0.14, 1.0, 0]], 0.065), mat('#3cc552'))
    return g
  },
  lemongrass: () => {
    const g = new Group()
    const stalks = [[-0.24, 0.1, 0.13, 0.05], [0.02, 0.2, 0.02, 0.08], [0.26, 0.08, -0.13, -0.02], [0.0, -0.24, 0.0, -0.1]]
    stalks.forEach(([x, z, rz, rx], i) => {
      const s = new Group()
      put(s, new LatheGeometry([[0, -1.1], [0.14, -1.08], [0.2, -0.92], [0.17, -0.55], [0.12, 0], [0.09, 0.4]].map(p => new Vector2(...p)), 22), mat('#f3f5c4'))
      put(s, new SphereGeometry(0.17, 16, 10), mat('#d98cc8'), { p: [0, -0.99, 0], s: [1, 0.75, 1] })
      put(s, new CylinderGeometry(0.075, 0.105, 0.75, 14), mat('#a6e36a'), { p: [0, 0.55, 0] })
      for (let k = 0; k < 3; k++) {
        const o = new Object3D()
        o.rotation.y = k * 2.1 + i
        o.position.y = 0.6
        put(o, leaf({ len: 0.85 - k * 0.12, wid: 0.075, thick: 0.05, bend: 0.38, fold: 0.1, peak: 0.3 }), mat(k % 2 ? '#5ccf58' : '#7fdc5f'), { r: [0.14, 0, 0] })
        s.add(o)
      }
      s.position.set(x, -0.08, z); s.rotation.set(rx, 0, rz)
      g.add(s)
    })
    band(g, -0.42, 0.42, '#ff4fa3')
    return g
  },
  corn: () => {
    const g = new Group()
    const prof = y => 0.5 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (y + 0.45) / 1.6), 2.3)), 0.6)
    put(g, new LatheGeometry(Array.from({ length: 20 }, (_, i) => { const y = -0.75 + i * 0.1; return new Vector2(Math.max(0.001, (y < -0.45 ? 0.45 : prof(y)) - 0.04), y) }), 24), mat('#ffc21f'))
    for (let r = 0; r < 15; r++) {
      const y = -0.55 + r * 0.116, rad = y < -0.45 ? 0.47 : prof(y)
      if (rad < 0.09) continue
      const n = 13
      for (let i = 0; i < n; i++) {
        const a = ((i + (r % 2) * 0.5) / n) * Math.PI * 2, s = 0.082 * (0.5 + rad)
        put(g, new SphereGeometry(1, 9, 7), mat((i * 7 + r * 3) % 5 ? '#ffd22e' : '#ffe36b', 0.2), { p: [Math.cos(a) * rad, y, Math.sin(a) * rad], r: [0, -a, 0], s: [s * 1.1, s * 0.95, s * 1.45 * (0.5 + rad)] })
      }
    }
    for (let i = 0; i < 5; i++) {
      const o = new Object3D()
      o.rotation.y = (i / 5) * Math.PI * 2
      const inner = new Object3D()
      inner.position.set(0, -1.0, 0.3); inner.rotation.x = 0.3
      put(inner, leaf({ len: 1.5, wid: 0.36, thick: 0.06, bend: 0.12, fold: -0.35, peak: 0.38 }), mat(i % 2 ? '#5fce4c' : '#8be05c'))
      o.add(inner); g.add(o)
    }
    put(g, new CylinderGeometry(0.17, 0.13, 0.3, 16), mat('#a6e36a'), { p: [0, -1.02, 0] })
    return g
  },
  /* ข้าวกะเพราไข่ดาว */
  plate: () => {
    const g = new Group(), rand = rng(9)
    put(g, new LatheGeometry([[0, -0.2], [0.75, -0.2], [0.95, -0.12], [1.35, 0.1], [1.4, 0.16], [1.33, 0.17], [0.92, -0.03], [0, -0.06]].map(p => new Vector2(...p)), 56), mat('#b48cff', 0.18, DoubleSide))
    put(g, new SphereGeometry(0.72, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', 0.6), { p: [-0.32, -0.08, -0.05], s: [1, 0.78, 1] })
    for (let i = 0; i < 90; i++) {
      const a = rand() * Math.PI * 2, e = Math.acos(rand())
      const x = Math.sin(e) * Math.cos(a), y = Math.cos(e), z = Math.sin(e) * Math.sin(a)
      put(g, new CapsuleGeometry(0.035, 0.09, 3, 7), mat('#fffdf4', 0.5), { p: [-0.32 + x * 0.72, -0.08 + y * 0.56, -0.05 + z * 0.72], r: [rand() * 3, rand() * 3, rand() * 3] })
    }
    for (let i = 0; i < 38; i++) {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * 0.5
      put(g, new SphereGeometry(0.09 + rand() * 0.06, 9, 7), mat(['#a5532a', '#8d4422', '#c06a35'][i % 3], 0.35), { p: [0.62 + Math.cos(a) * d * 0.85, 0.03 + (0.5 - d) * 0.5, 0.12 + Math.sin(a) * d * 1.3], s: [1, 0.8, 1.15] })
    }
    for (let i = 0; i < 6; i++) put(g, leaf({ len: 0.42, wid: 0.16, thick: 0.05, bend: 0.2, fold: 0.3, peak: 0.42 }), mat('#2fb457'), { p: [0.55 + rand() * 0.3, 0.27, -0.25 + rand() * 0.6], r: [1.1, rand() * 6, 0] })
    for (let i = 0; i < 5; i++) put(g, new TorusGeometry(0.075, 0.032, 8, 16), mat('#ff2d3d', 0.2), { p: [0.4 + rand() * 0.55, 0.3, -0.2 + rand() * 0.7], r: [1.2, rand(), 0] })
    const egg = new SphereGeometry(0.6, 40, 16)
    const pos = egg.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const a = Math.atan2(pos.getZ(i), pos.getX(i)), k = 1 + 0.1 * Math.sin(a * 5) + 0.06 * Math.sin(a * 3 + 1)
      pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * 0.17, pos.getZ(i) * k)
    }
    egg.computeVertexNormals()
    put(g, egg, mat('#ffffff', 0.25), { p: [-0.28, 0.5, 0.06], r: [0.18, 0, 0.06] })
    put(g, new SphereGeometry(0.25, 24, 16), mat('#ffb400', 0.1), { p: [-0.26, 0.56, 0.08], s: [1, 0.72, 1] })
    return g
  },
}

export const MODEL_IDS = Object.keys(builders)

const cache = new Map()
/* คืนสำเนาที่ใช้ geometry ร่วมกัน เรียกซ้ำได้ไม่เปลือง */
export function createModel(id) {
  if (!cache.has(id)) {
    const m = bake((builders[id] ?? builders.morningglory)())
    // จัดกึ่งกลางและย่อให้สูง 2 หน่วยเท่ากันทุกตัว (จานใช้ความกว้าง)
    const box = new Box3().setFromObject(m), c = box.getCenter(new Vector3()), size = box.getSize(new Vector3())
    const k = 2 / Math.max(size.y, size.x * (id === 'plate' ? 1 : 0.82))
    m.children.forEach(o => o.geometry.translate(-c.x, -c.y, -c.z).scale(k, k, k))
    cache.set(id, m)
  }
  return cache.get(id).clone()
}

/* ตะกร้าพลาสติกแบบตลาดนัด */
export function createBasket(color = '#ff4fa3', handle = '#ffd53d') {
  const g = new Group()
  const R = y => 1.12 + 0.24 * ((y + 0.8) / 1.5)
  put(g, new CylinderGeometry(R(-0.8), R(-0.8), 0.1, 40), mat(color), { p: [0, -0.8, 0] })
  for (const [y, t] of [[-0.76, 0.09], [-0.1, 0.06], [0.7, 0.13]]) put(g, new TorusGeometry(R(y), t, 12, 56), mat(color), { p: [0, y, 0], r: [Math.PI / 2, 0, 0] })
  const n = 22
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
    put(g, tube([[c * R(-0.8), -0.78, s * R(-0.8)], [c * R(0), 0, s * R(0)], [c * R(0.7), 0.68, s * R(0.7)]], 0.075, 6), mat(color))
  }
  const h = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [Math.cos(a) * 1.36, 0.68 + Math.sin(a) * 1.35, -0.35 * Math.sin(a)] })
  put(g, tube(h, 0.1, 40), mat(handle))
  for (const x of [-1.36, 1.36]) put(g, new SphereGeometry(0.2, 18, 14), mat(handle), { p: [x, 0.68, 0] })
  return bake(g)
}

