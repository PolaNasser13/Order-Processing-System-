import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { PLANE_FRAG, PLANE_VERT, STAR_FRAG, STAR_VERT } from './galaxyShaders'
import { buildStarFieldGeometry } from './galaxyStars'

const INCLINATION = (55 * Math.PI) / 180
const POS_ANGLE = (18 * Math.PI) / 180
const PATTERN_PERIOD = 420
const CAM_FOV = 22
const CAM_Z = 4.05
const PLANE_SIZE = 2.0

export function createWebGLGalaxy(canvas, image, initialSize) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0x000000, 1)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.94

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(CAM_FOV, initialSize.w / initialSize.h, 0.1, 20)
  camera.position.set(0, 0, CAM_Z)

  const tiltGroup = new THREE.Group()
  tiltGroup.rotation.z = POS_ANGLE
  tiltGroup.rotation.x = -INCLINATION
  scene.add(tiltGroup)

  const spinGroup = new THREE.Group()
  tiltGroup.add(spinGroup)

  const texture = new THREE.Texture(image)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  texture.needsUpdate = true

  const planeGeo = new THREE.PlaneGeometry(PLANE_SIZE, PLANE_SIZE, 1, 1)
  const planeMat = new THREE.ShaderMaterial({
    vertexShader: PLANE_VERT,
    fragmentShader: PLANE_FRAG,
    uniforms: {
      uMap: { value: texture },
      uGain: { value: 0.72 },
      uTime: { value: 0 },
    },
    depthWrite: false,
    transparent: false,
  })
  const planeMesh = new THREE.Mesh(planeGeo, planeMat)
  spinGroup.add(planeMesh)

  const maxStars = initialSize.mobile ? 80000 : 160000
  const cornerStars = 20000
  const starGeo = buildStarFieldGeometry(image, maxStars, PLANE_SIZE)
  const starMat = new THREE.ShaderMaterial({
    vertexShader: STAR_VERT,
    fragmentShader: STAR_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uBrightness: { value: 0.95 },
    },
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const starPoints = new THREE.Points(starGeo, starMat)
  spinGroup.add(starPoints)

  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(initialSize.w, initialSize.h),
    0.35,
    0.6,
    0.82,
  )
  composer.addPass(bloomPass)
  composer.addPass(new OutputPass())

  let curW = 0
  let curH = 0
  let curDpr = 0
  let curCorner = null

  const resize = (w, h, isCorner) => {
    const dpr = Math.min(window.devicePixelRatio || 1, isCorner ? 1.5 : 2)
    if (curW === w && curH === h && curDpr === dpr && curCorner === isCorner) return
    curW = w
    curH = h
    curDpr = dpr
    curCorner = isCorner
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    composer.setPixelRatio(dpr)
    composer.setSize(w, h)
    bloomPass.resolution.set(Math.max(1, Math.round(w * dpr)), Math.max(1, Math.round(h * dpr)))
    starMat.uniforms.uPixelRatio.value = dpr
    starGeo.setDrawRange(0, isCorner ? Math.min(cornerStars, maxStars) : maxStars)
    planeMat.uniforms.uGain.value = isCorner ? 0.92 : 0.72
    starMat.uniforms.uBrightness.value = isCorner ? 0.72 : 0.95
  }

  const draw = (elapsed, size, opts = {}) => {
    const { isCorner = false, px = 0, py = 0, animate = true } = opts
    resize(size.w, size.h, isCorner)

    const offX = !isCorner && animate ? px : 0
    const offY = !isCorner && animate ? py : 0

    const halfH = Math.tan(((CAM_FOV * Math.PI) / 180) * 0.5) * CAM_Z
    const worldPerPx = (halfH * 2) / Math.max(1, size.h)
    camera.position.x = -offX * 10 * worldPerPx
    camera.position.y = offY * 10 * worldPerPx
    camera.lookAt(0, 0, 0)

    spinGroup.rotation.z = -(elapsed * Math.PI * 2) / PATTERN_PERIOD
    planeMat.uniforms.uTime.value = elapsed
    starMat.uniforms.uTime.value = elapsed

    if (isCorner) {
      renderer.render(scene, camera)
    } else {
      composer.render()
    }
  }

  const dispose = () => {
    composer.dispose()
    bloomPass.dispose()
    planeGeo.dispose()
    planeMat.dispose()
    starGeo.dispose()
    starMat.dispose()
    texture.dispose()
    renderer.dispose()
  }

  return { draw, dispose, maxStars, cornerStars }
}
