import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'

// Renders a model as a shaded technical drawing: flat-shaded gray surfaces
// so the form reads, thick white feature edges, a faint "x-ray" pass showing
// hidden edges, and an optional blueprint grid floor. Slow turntable; drag to
// rotate (with inertia). The WebGL context is only created once the host first
// scrolls near the viewport, so hidden/off-screen instances cost nothing.

const cache = new Map()
const loader = new GLTFLoader()
const stlLoader = new STLLoader()
export const loadModel = (url) => {
  if (!cache.has(url)) {
    const job = /\.stl($|\?)/i.test(url)
      ? stlLoader.loadAsync(url).then((geo) => {
          const scene = new THREE.Group()
          scene.add(new THREE.Mesh(geo))
          return { scene }
        })
      : loader.loadAsync(url)
    job.catch(() => {}) // reported by the instance that renders it
    cache.set(url, job)
  }
  return cache.get(url)
}

const clampPitch = (p) => Math.max(-0.6, Math.min(1.1, p))

export function buildBlueprint(gltf, { edgeAngle = 24, flip = false, zUp = false, ghostOpacity = 0.16, lineWidth = 1.6 } = {}) {
  const src = gltf.scene.clone(true)
  if (zUp) src.rotation.x = -Math.PI / 2
  src.updateMatrixWorld(true)

  // orient: longest horizontal axis becomes X (nose toward -X unless flipped)
  const box = new THREE.Box3().setFromObject(src)
  const size = box.getSize(new THREE.Vector3())
  const holder = new THREE.Group()
  holder.add(src)
  if (size.z > size.x) holder.rotation.y = Math.PI / 2
  if (flip) holder.rotation.y += Math.PI
  holder.updateMatrixWorld(true)

  const box2 = new THREE.Box3().setFromObject(holder)
  const s2 = box2.getSize(new THREE.Vector3())
  const center = box2.getCenter(new THREE.Vector3())
  const scale = 10 / Math.max(s2.x, s2.z, zUp ? s2.y : 0)
  holder.position.sub(center.multiplyScalar(scale))
  holder.scale.setScalar(scale)

  // flat-shaded gray so faces separate from each other and from the black page
  const fill = new THREE.MeshStandardMaterial({
    color: 0x5a5a5a,
    roughness: 0.85,
    metalness: 0,
    flatShading: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    side: THREE.DoubleSide,
  })
  const edge = new LineMaterial({ color: 0xffffff, linewidth: lineWidth, worldUnits: false })
  const ghost = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: ghostOpacity, depthTest: false })

  const meshes = []
  src.traverse((o) => o.isMesh && meshes.push(o))
  for (const m of meshes) {
    const geo = m.geometry
    const edges = new THREE.EdgesGeometry(geo, edgeAngle)
    m.material = fill
    m.add(new LineSegments2(new LineSegmentsGeometry().fromEdgesGeometry(edges), edge))
    const g = new THREE.LineSegments(edges, ghost)
    g.renderOrder = -1
    m.add(g)
  }

  const root = new THREE.Group()
  root.add(holder)
  root.userData.lineMaterial = edge
  root.userData.materials = [fill, edge, ghost]
  root.userData.height = s2.y * scale
  root.userData.radius = new THREE.Box3().setFromObject(root).getBoundingSphere(new THREE.Sphere()).radius
  return root
}

export default function BlueprintJet({
  src,
  className = '',
  speed = 0.18,
  pitch = 22,
  startYaw = 35,
  zoom = 1,
  fov = 30,
  edgeAngle = 24,
  lineWidth = 1.6,
  flip = false,
  zUp = false,
  grid = true,
  interactive = true,
  fade = false,
  label,
}) {
  const hostRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // start fetching/parsing right away; GPU work waits until the host is near view
    const modelJob = loadModel(src)
    const materials = []
    let renderer = null
    let scene, camera, pivot, floor
    let lineMaterial = null
    let distance = 20
    let fitRadius = 5.8
    let alive = true
    let ready = false
    let visible = false
    let raf = 0
    let last = 0
    let t = 0

    const init = () => {
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
      } catch {
        return false
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setClearColor(0x000000, 0)
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
      if (fade) {
        // soften every edge of the canvas so a wingtip never ends in a hard cut
        const m = 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%)'
        renderer.domElement.style.maskImage = m
        renderer.domElement.style.webkitMaskImage = m
      }
      host.appendChild(renderer.domElement)

      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 400)
      pivot = new THREE.Group()
      scene.add(pivot)
      // soft sky/ground fill plus a key light that rides with the camera,
      // so the lit side always faces the viewer as the model turns
      scene.add(new THREE.HemisphereLight(0xffffff, 0x202020, 1.6))
      const key = new THREE.DirectionalLight(0xffffff, 2.2)
      key.position.set(-4, 6, 5)
      camera.add(key)
      scene.add(camera)

      if (grid) {
        floor = new THREE.GridHelper(40, 40, 0xffffff, 0xffffff)
        floor.material.transparent = true
        floor.material.opacity = 0.16
        floor.material.depthWrite = false
        materials.push(floor.material)
        scene.add(floor)
      }

      modelJob
        .then((gltf) => {
          if (!alive) return
          const model = buildBlueprint(gltf, { edgeAngle, flip, zUp, lineWidth })
          pivot.add(model)
          lineMaterial = model.userData.lineMaterial
          materials.push(...model.userData.materials)
          if (floor) floor.position.y = -(model.userData.height / 2) - 1.2
          fitRadius = Math.max(5.2, model.userData.radius)
          resize()
          ready = true
          host.dataset.ready = '1'
          wake()
        })
        .catch((e) => console.warn('Blueprint model failed to load', src, e))

      resize()
      ro.observe(host)
      return true
    }

    const resize = () => {
      if (!renderer) return
      const w = Math.max(1, host.clientWidth)
      const h = Math.max(1, host.clientHeight)
      renderer.setSize(w, h, false)
      lineMaterial?.resolution.set(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      // frame a ~11-unit sphere (models are normalised to 10 units) in the narrower axis
      const half = THREE.MathUtils.degToRad(fov / 2)
      distance = ((fitRadius * 0.8) / Math.tan(half) / Math.min(1, camera.aspect)) / zoom
      wake()
    }
    const ro = new ResizeObserver(resize)

    // pointer drag → rotation with inertia; move/up listeners only live during a drag
    const drag = { on: false, x: 0, y: 0, yaw: 0, pitch: 0, vy: 0, vp: 0 }
    const move = (e) => {
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      drag.x = e.clientX
      drag.y = e.clientY
      drag.vy = dx * 0.006
      drag.vp = dy * 0.004
      drag.yaw += drag.vy
      drag.pitch = clampPitch(drag.pitch + drag.vp)
      wake()
    }
    const up = () => {
      drag.on = false
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
    const down = (e) => {
      if (drag.on) return
      drag.on = true
      drag.x = e.clientX
      drag.y = e.clientY
      host.setPointerCapture?.(e.pointerId)
      window.addEventListener('pointermove', move, { passive: true })
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', up)
    }
    if (interactive) host.addEventListener('pointerdown', down)

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !renderer && !init()) {
        io.disconnect()
        return
      }
      wake()
    }, { rootMargin: '100px' })
    io.observe(host)

    // a jet behind an open case-study panel can't be seen through the blur, so it rests
    const covered = () => document.documentElement.dataset.caseStudy === 'open' && !host.closest('[role="dialog"]')
    window.addEventListener('casestudychange', wake)

    function wake() {
      if (!raf && visible && alive && renderer && !covered()) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    function frame(now) {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt

      if (!drag.on) {
        drag.vy *= Math.exp(-dt * 3)
        drag.vp *= Math.exp(-dt * 3)
        drag.yaw += drag.vy
        drag.pitch = clampPitch(drag.pitch + drag.vp)
      }

      const yaw = THREE.MathUtils.degToRad(startYaw) + (reduce ? 0 : t * speed) + drag.yaw
      const pit = Math.max(-1.2, Math.min(1.5705, THREE.MathUtils.degToRad(pitch) + drag.pitch))
      camera.position.set(Math.cos(pit) * Math.sin(yaw) * distance, Math.sin(pit) * distance, Math.cos(pit) * Math.cos(yaw) * distance)
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)

      const moving = !reduce || Math.abs(drag.vy) > 1e-4 || Math.abs(drag.vp) > 1e-4
      if (visible && alive && !covered() && (!ready || moving || drag.on)) raf = requestAnimationFrame(frame)
    }

    return () => {
      window.removeEventListener('casestudychange', wake)
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      up()
      host.removeEventListener('pointerdown', down)
      if (!renderer) return
      // cloned meshes share the cached source geometry, so only dispose what we built
      scene.traverse((o) => {
        if (o.geometry && (o.isLineSegments || o.isLineSegments2)) o.geometry.dispose()
      })
      materials.forEach((m) => m.dispose())
      renderer.dispose()
      renderer.forceContextLoss?.()
      renderer.domElement.remove()
    }
  }, [src, speed, pitch, startYaw, fov, edgeAngle, lineWidth, flip, zUp, grid, interactive, zoom, fade])

  return (
    <div
      ref={hostRef}
      className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} ${interactive ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
      style={{ touchAction: 'pan-y' }}
      role="img"
      aria-label={label}
    />
  )
}
