/* Umumiy yoritish va render sozlamasi: fotostudiya. Yumshoq chiroqlar (softbokslar) sirtlarda aks etadi, pol to‘q va sal yaltiroq —
   qurilmalar suratga olingan studiyaning o‘zi, shuning uchun hamma 3D sahna bir joyda turgandek ko‘rinadi. */
import { Color, DirectionalLight, DoubleSide, Group, HemisphereLight, LinearMipmapLinearFilter, LinearFilter, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, NeutralToneMapping, PCFShadowMap, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, ShadowMaterial, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget } from 'three'
import { FLOOR } from '../film/sahna.js'
export const MIR = { value: 0 }
/** Buyum sirti: satin metall ustida yupqa lak. Yonganda yorug‘lik qirralarga yig‘iladi — plastmassa kabi bir tekis porlamaydi. */
export function finish(o = {}) {
  const m = new MeshPhysicalMaterial({ roughness: .40, metalness: .50, clearcoat: .35, clearcoatRoughness: .28, ...o }), hh = (m.hh = { value: 0 }); m.onBeforeCompile = s => {
    s.uniforms.hh = hh;
    s.uniforms.mir = MIR; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWy; varying vec3 vOb, vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb = position; vOn = normal;').replace('#include <project_vertex>', '#include <project_vertex>\nvWy = (modelMatrix * vec4(transformed, 1.)).y;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWy; varying vec3 vOb, vOn; uniform float mir, hh;').replace('#include <color_fragment>', '#include <color_fragment>\nvec3 ac = diffuseColor.rgb; float on = saturate(max(emissive.r, max(emissive.g, emissive.b)) * 9.); diffuseColor.rgb = mix(vec3(.040, .043, .048), ac * (.50 + .22 * on), .42 + .50 * on);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float rk = 1. - saturate(dot(normalize(vViewPosition), normal)); totalEmissiveRadiance *= .22 + 2.4 * rk * rk; if (hh > .05) { float q = abs(vOb.y - hh * .30) / .016, sd = smoothstep(.75, .25, abs(vOn.y)); totalEmissiveRadiance += ac * (smoothstep(1.3, .5, q) * 1.5 + exp(-q * .28) * .20) * sd * (.55 + .9 * on); } }').replace('#include <opaque_fragment>', '#include <opaque_fragment>\nif (mir > .5) { if (vWy > -.004) discard; gl_FragColor.a *= exp(vWy * 1.15); }')
  }; m.customProgramCacheKey = () => 'st2'; return m
}
export function lights(root, P, size = 9) {
  const h = new HemisphereLight('#dfe6f2', '#15171a', .42), k = new DirectionalLight('#fff6ea', 1.45), t = new DirectionalLight('#eef3ff', .55), b = new DirectionalLight('#dfe9ff', .9); k.position.set(-6, 11, 6.5); t.position.set(.6, 15, .8); b.position.set(6, 5, -9)
  for (const [l, r] of [[k, 6], [t, 15]]) { l.castShadow = true; Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 34 }); l.shadow.mapSize.set(1024, 1024); l.shadow.radius = r; l.shadow.bias = -.0006; l.shadow.normalBias = .03 }
  root.add(h, k, t, b)
}
export function renderer(canvas, P, o = {}) {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', ...o })
  r.outputColorSpace = SRGBColorSpace; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.0
  r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.setClearColor(0, 0)
  return r
}
/** Atrofdagi yorug‘likning aksi: qorong‘i xona va beshta softboks. */
export function environment(r, scene) {
  const s = new Scene(), g = new PMREMGenerator(r); s.background = new Color(.045, .047, .052); const box = (x, y, z, w, h, c, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) }
  box(-3, 11, -1, 15, 9, '#fffaf2', 9); box(-13, 7, 5, 6, 12, '#e6f0ff', 9); box(13.5, 5.5, -3, 3, 12, '#ffe6c9', 11); box(1, 9, -15, 17, 3.2, '#dcebff', 11); box(7, 15, -14, 16, 6, '#eef4ff', 5); box(0, -6, 0, 60, 60, '#23262b', .6)
  const e = g.fromScene(s, .03); scene.environment = e.texture; scene.environmentIntensity = .72; g.dispose(); s.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose() }); return e
}
/** Studiya poli: softbokslar va buyumlarning xira aksi, ustida soyalar. */
export class Floor {
  constructor(r, scene, root) {
    const K = this.K = 13, u = this.u = { rx: { value: new Vector3() }, ry: { value: new Vector3() }, rf: { value: new Vector3() }, eye: { value: new Vector3() }, expo: { value: 1 }, dk: { value: .74 }, time: { value: 0 }, ref: { value: null }, rs: { value: new Vector2(1, 1) }, rk: { value: 0 } }; void K; this.r = r; this.scene = scene; this.root = root
    this.bg = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'uniform vec3 rx, ry, rf; varying vec3 d; varying vec2 v; void main(){ v = position.xy; d = rf + rx * v.x + ry * v.y; gl_Position = vec4(v, 1., 1.); }', fragmentShader: FLOOR })); this.bg.frustumCulled = false; this.bg.renderOrder = -100; scene.add(this.bg)
    this.sh = new Mesh(new PlaneGeometry(90, 90), new ShadowMaterial({ opacity: .46, depthWrite: false })); this.sh.rotation.x = -Math.PI / 2; this.sh.position.y = -.004; this.sh.receiveShadow = true; this.sh.renderOrder = -50; scene.add(this.sh)
  }
  set(on) { this.bg.visible = true; this.on = on; this.sh.visible = on }
  paint(cam, W, H, q) {
    const u = this.u, K = this.K, z = v => v.set(v.x, -v.z, v.y), e = cam.matrixWorld.elements, T = Math.tan(cam.fov * Math.PI / 360); z(u.eye.value.copy(cam.position)).multiplyScalar(K); z(u.rx.value.set(e[0], e[1], e[2])).multiplyScalar(T * cam.aspect); z(u.ry.value.set(e[4], e[5], e[6])).multiplyScalar(T); z(u.rf.value.set(-e[8], -e[9], -e[10])); u.time.value = performance.now() * .001 % 100
    const r = this.r; if (this.on && q > .9) {
      const w = Math.max(8, Math.round(W * q / 3)), h = Math.max(8, Math.round(H * q / 3)); if (!this.rt) this.rt = new WebGLRenderTarget(w, h, { generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, samples: 0 }); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h)
      this.bg.visible = this.sh.visible = false; this.root.scale.y = -1; this.root.updateMatrixWorld(true); MIR.value = 1; const au = r.shadowMap.autoUpdate, tm = r.toneMapping; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, cam); r.setRenderTarget(null); r.shadowMap.autoUpdate = au; r.toneMapping = tm; MIR.value = 0; this.root.scale.y = 1; this.root.updateMatrixWorld(true); this.bg.visible = this.sh.visible = true; u.ref.value = this.rt.texture; u.rs.value.set(1 / (W * q), 1 / (H * q)); u.rk.value = 1
    } else u.rk.value = 0
    r.render(this.scene, cam)
  }
  dispose() { this.rt && this.rt.dispose(); for (const m of [this.bg, this.sh]) { m.geometry.dispose(); m.material.dispose() } }
}
export { Group }
