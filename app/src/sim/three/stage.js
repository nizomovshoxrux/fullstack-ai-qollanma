/* Umumiy yoritish va render sozlamasi: qorong‘i studiya, yumshoq asosiy nur va orqadan ko‘k kontur nur. */
import { DirectionalLight, HemisphereLight, NeutralToneMapping, PCFShadowMap, PMREMGenerator, SRGBColorSpace, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export function lights(scene, P, size = 9) {
  const h = new HemisphereLight('#a9c4ff', '#121518', .85)
  const k = new DirectionalLight('#f3f7ff', 2.1); k.position.set(-5, 11, 7); k.castShadow = true
  Object.assign(k.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 34 }); k.shadow.mapSize.set(1024, 1024); k.shadow.radius = 7; k.shadow.bias = -.0006; k.shadow.normalBias = .03
  const r = new DirectionalLight('#79a8ff', 1.5); r.position.set(7, 4.5, -8)
  const f = new DirectionalLight('#a99bff', .45); f.position.set(-9, 3, -4)
  scene.add(h, k, r, f)
}
export function renderer(canvas, P, o = {}) {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', ...o })
  r.outputColorSpace = SRGBColorSpace; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.06
  r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.setClearColor(0, 0)
  return r
}
/** Atrofdagi yorug‘likning aksi: sirtlar plastmassa emas, metall va shishaga o‘xshaydi. */
export function environment(r, scene) { const g = new PMREMGenerator(r), e = g.fromScene(new RoomEnvironment(), .04); scene.environment = e.texture; scene.environmentIntensity = .3; g.dispose(); return e }
