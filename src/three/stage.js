/* กล้อง แสง และ renderer ที่ใช้ร่วมกันทั้งหน้าเว็บและตอนเรนเดอร์คลิป */
import { AmbientLight, DirectionalLight, NoToneMapping, PMREMGenerator, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export function createStage(canvas, { fov = 30, dpr = 1, preserve = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: preserve })
  renderer.setPixelRatio(dpr)
  renderer.toneMapping = NoToneMapping // ให้สีจัดตรงตามที่ตั้งไว้
  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = env.texture
  scene.environmentIntensity = 0.42
  pmrem.dispose()
  const key = new DirectionalLight('#fff4e0', 1.75)
  key.position.set(3, 5, 6)
  const rim = new DirectionalLight('#ff9bd2', 1.2)
  rim.position.set(-5, 1.5, -3)
  scene.add(key, rim, new AmbientLight('#efe6ff', 0.55))
  const camera = new PerspectiveCamera(fov, 1, 0.1, 100)
  return { renderer, scene, camera, dispose() { env.dispose(); renderer.dispose() } }
}
