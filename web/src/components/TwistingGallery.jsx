// A vertical column of image tiles that twist, sway and tilt in 3D as they pass the centre.
// Written for this site after React Bits Pro "Twisting Gallery" (no Pro license installed);
// prop names follow its docs. Drag (or swipe sideways) to move it, click a tile to centre it,
// click the centred tile to open it. Arrow keys move one tile, Enter opens.
import { useEffect, useRef } from 'react'

const noise = (...v) => {
  let h = 2166136261
  for (const x of v) {
    h = Math.imul(h ^ (x | 0), 16777619)
    h ^= h >>> 13
    h = Math.imul(h, 0x5bd1e995)
    h ^= h >>> 15
  }
  return (h >>> 0) / 4294967296
}

export default function TwistingGallery({
  images = [],
  itemWidth = 300,
  aspectRatio = 0.8,
  gap = 80,
  borderRadius = 7,
  grayscale = 1,
  perspective = 900,
  sway = 0.2,
  tilt = 10,
  twistMin = 200,
  twistMax = 290,
  roll = 10,
  depth = 150,
  shading = 0.6,
  hoverTilt = 6,
  blur = 12,
  blurSensitivity = 40,
  desaturate = 1,
  seed = 1,
  overshoot = 0.2,
  smooth = 0.8,
  inertia = 0.95,
  snap = true,
  wheel = false,
  wheelSpeed = 1,
  dragSpeed = 1,
  autoScroll = 0,
  pauseOnHover = true,
  tileClassName = '',
  fit = 'cover',
  ariaLabel = 'Image gallery',
  onIndexChange,
  onItemClick,
  apiRef,
  className = '',
  children,
}) {
  const hostRef = useRef(null)
  const tilesRef = useRef([])
  const cb = useRef({})
  cb.current = { onIndexChange, onItemClick }
  const items = images.map((im) => (typeof im === 'string' ? { src: im } : im))
  const n = items.length

  useEffect(() => {
    const host = hostRef.current
    if (!host || !n) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 1, H = 1, w = 1, h = 1, pitch = 1, total = 1
    let pos = 0, cur = 0, prev = 0, vel = 0
    let drag = null, hover = false, visible = false, alive = true, raf = 0, last = performance.now()
    let active = -1, speedK = 0
    const pointer = { x: 0, y: 0 }
    // per-tile constants (seeded noise) and the last values written, so a frame only
    // touches the DOM for what actually changed
    const tiles = Array.from({ length: n }, (_, i) => ({
      dir: noise(seed, i, 9) > 0.5 ? 1 : -1,
      twist: twistMin + (twistMax - twistMin) * noise(seed, i, 1),
      tilt: noise(seed, i, 2) * 2 - 1,
      roll: noise(seed, i, 3) * 2 - 1,
      phase: noise(seed, i, 4) - 0.5,
      shown: null,
      z: '',
      shade: '',
      fx: '',
    }))

    const measure = () => {
      W = host.clientWidth || 1
      H = host.clientHeight || 1
      w = Math.min(itemWidth, W * 0.8, H * aspectRatio * 0.82)
      h = w / aspectRatio
      pitch = h + gap
      total = pitch * n
      tilesRef.current.forEach((el) => {
        if (!el) return
        el.style.width = `${w}px`
        el.style.height = `${h}px`
        el.style.marginLeft = `${-w / 2}px`
        el.style.marginTop = `${-h / 2}px`
      })
      wake()
    }

    const goTo = (i) => {
      // nearest position that shows tile i in the centre
      const base = Math.round(pos / total) * total + i * pitch
      const options = [base - total, base, base + total]
      pos = options.reduce((a, b) => (Math.abs(b - pos) < Math.abs(a - pos) ? b : a))
      vel = 0
      wake()
    }
    const step = (d) => goTo((((Math.round(pos / pitch) + d) % n) + n) % n)
    if (apiRef) apiRef.current = { goTo, step }

    const frame = (now) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const f = dt * 60
      const auto = autoScroll && !reduce && !drag && !(hover && pauseOnHover)
      if (!drag) {
        if (auto) pos += autoScroll * dt
        pos += vel * f
        vel *= Math.pow(inertia, f)
        if (Math.abs(vel) < 0.05) vel = 0
        if (snap && !autoScroll && !vel) {
          const target = Math.round(pos / pitch) * pitch
          pos += (target - pos) * (1 - Math.exp(-dt * 9))
        }
      }
      cur = drag ? pos : cur + (pos - cur) * (1 - Math.exp(-dt * (1 - smooth) * 45))
      const moved = Math.abs(cur - prev) / Math.max(f, 0.01)
      prev = cur
      speedK += (Math.min(1, moved / blurSensitivity) - speedK) * (1 - Math.exp(-dt * 10))

      const R = (H / 2) * (1 + overshoot) + h / 2
      const idx = ((Math.round(cur / pitch) % n) + n) % n
      const k = reduce ? 0 : 1
      const gray = Math.min(1, grayscale + desaturate * speedK)
      const blurPx = (blur * speedK * speedK).toFixed(2)
      // identical to grayscale(0) blur(0px), but lets the browser skip the filter pass
      const fx = gray === 0 && blurPx === '0.00' ? 'none' : `grayscale(${gray}) blur(${blurPx}px)`
      tilesRef.current.forEach((el, i) => {
        const tile = tiles[i]
        if (!el || !tile) return
        let y = i * pitch - cur
        y = ((((y + total / 2) % total) + total) % total) - total / 2
        const t = y / R
        const shown = Math.abs(t) <= 1.15
        if (shown !== tile.shown) {
          tile.shown = shown
          el.style.visibility = shown ? 'visible' : 'hidden'
        }
        if (!shown) return
        let ry = k * tile.dir * t * (tile.twist / 2)
        let rx = k * tilt * tile.tilt * Math.abs(t)
        const rz = k * roll * tile.roll * t
        if (i === idx && hoverTilt && hover && !drag && Math.abs(t) < 0.2) {
          ry += ((pointer.x - W / 2) / (W / 2)) * hoverTilt
          rx -= ((pointer.y - H / 2) / (H / 2)) * hoverTilt
        }
        const x = k * sway * (W / 2) * Math.sin(t * Math.PI * 0.9 + tile.phase)
        const z = -depth * Math.min(1, Math.abs(t))
        el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`
        const zIndex = String(1000 - Math.round(Math.abs(t) * 100))
        if (zIndex !== tile.z) el.style.zIndex = tile.z = zIndex
        const shade = (shading * (1 - Math.abs(Math.cos((ry * Math.PI) / 180)))).toFixed(3)
        if (shade !== tile.shade) el.style.setProperty('--shade', (tile.shade = shade))
        if (fx !== tile.fx) el.style.setProperty('--fx', (tile.fx = fx))
      })
      if (idx !== active) {
        active = idx
        host.dataset.active = String(idx)
        cb.current.onIndexChange?.(idx)
      }
      const settling = drag || vel || auto || Math.abs(pos - cur) > 0.1 || speedK > 0.01 || (snap && Math.abs(pos - Math.round(pos / pitch) * pitch) > 0.1)
      if (settling && visible && alive) raf = requestAnimationFrame(frame)
    }
    function wake() {
      if (!raf && visible && alive) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    const local = (e) => {
      const r = host.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
    }
    const down = (e) => {
      if (e.button) return
      local(e)
      drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId, moved: 0, target: e.target }
      vel = 0
      wake()
    }
    const move = (e) => {
      local(e)
      // hovering only matters for the centred tile's pointer tilt
      if (!drag) return hoverTilt && wake()
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      drag.x = e.clientX
      drag.y = e.clientY
      drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy))
      if (drag.moved > 5 && !drag.captured) {
        host.setPointerCapture?.(e.pointerId)
        drag.captured = true
      }
      const d = (Math.abs(dx) > Math.abs(dy) ? dx : dy) * dragSpeed
      pos -= d
      vel = -d * 0.9
      wake()
    }
    const up = () => {
      if (!drag) return
      const d = drag
      drag = null
      if (d.moved < 6) {
        vel = 0
        const tile = d.target.closest?.('[data-i]')
        if (tile) {
          const i = Number(tile.dataset.i)
          if (i === active) cb.current.onItemClick?.(i)
          else goTo(i)
        }
      }
      wake()
    }
    const onWheel = (e) => {
      const d = wheel ? (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) : e.deltaX
      if (!d || (!wheel && Math.abs(e.deltaX) < Math.abs(e.deltaY))) return
      e.preventDefault()
      pos += d * wheelSpeed
      vel = 0
      wake()
    }
    const key = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'Enter') cb.current.onItemClick?.(active)
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    const enter = () => { hover = true; wake() }
    const leave = () => { hover = false; wake() }

    host.addEventListener('pointerdown', down)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerup', up)
    host.addEventListener('pointercancel', up)
    host.addEventListener('pointerenter', enter)
    host.addEventListener('pointerleave', leave)
    host.addEventListener('wheel', onWheel, { passive: false })
    host.addEventListener('keydown', key)
    const ro = new ResizeObserver(measure)
    ro.observe(host)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() })
    io.observe(host)
    measure()

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      host.removeEventListener('pointerdown', down)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerup', up)
      host.removeEventListener('pointercancel', up)
      host.removeEventListener('pointerenter', enter)
      host.removeEventListener('pointerleave', leave)
      host.removeEventListener('wheel', onWheel)
      host.removeEventListener('keydown', key)
    }
  }, [n, itemWidth, aspectRatio, gap, grayscale, perspective, sway, tilt, twistMin, twistMax, roll, depth, shading, hoverTilt, blur, blurSensitivity, desaturate, seed, overshoot, smooth, inertia, snap, wheel, wheelSpeed, dragSpeed, autoScroll, pauseOnHover, apiRef])

  return (
    <div
      ref={hostRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} cursor-grab select-none overflow-hidden outline-none active:cursor-grabbing ${className}`}
      style={{ perspective: `${perspective}px`, touchAction: 'pan-y' }}
      data-lenis-prevent={wheel ? '' : undefined}
    >
      <div className="absolute left-1/2 top-1/2" style={{ transformStyle: 'preserve-3d' }}>
        {items.map((it, i) => (
          <div
            key={it.src + i}
            ref={(el) => (tilesRef.current[i] = el)}
            data-i={i}
            className="absolute left-0 top-0 will-change-transform"
            style={{ transformStyle: 'preserve-3d', visibility: 'hidden' }}
          >
            {[0, 1].map((back) => (
              <div
                key={back}
                className={`absolute inset-0 overflow-hidden ${tileClassName}`}
                style={{ borderRadius, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: back ? 'rotateY(180deg)' : undefined }}
              >
                <img src={it.src} alt={back ? '' : it.alt ?? ''} draggable={false} loading="lazy" className={`pointer-events-none block h-full w-full ${fit === 'contain' ? 'object-contain' : 'object-cover'}`} style={{ filter: 'var(--fx)' }} />
                <div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: 'var(--shade, 0)' }} />
              </div>
            ))}
          </div>
        ))}
      </div>
      {children}
    </div>
  )
}
