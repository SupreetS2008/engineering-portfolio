import { useEffect, useId, useRef } from 'react'

// Adapted from the SPADE site's BendingMarquee: two bands of text on S-curves that
// bend with scroll velocity. Recoloured to the blueprint black/white scheme.
const W = 1600
const H = 340
const COPIES = 6
const wrap = (v, m) => -(((v % m) + m) % m)
const pathFor = (y, bend) => `M -200 ${y} C ${W * 0.3} ${y - bend}, ${W * 0.7} ${y + bend}, ${W + 200} ${y}`

function Words({ items, outline }) {
  return items.map((w, i) => (
    <tspan key={i} fill={outline ? 'transparent' : '#fff'} stroke={outline ? '#fff' : 'none'} strokeWidth={outline ? 1.2 : 0}>
      {` ${w} `}
      <tspan fill="#fff" fillOpacity={0.5} stroke="none">{'✕'}</tspan>
    </tspan>
  ))
}

export default function BendingMarquee({ items, speed = 80, className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const pathA = useRef(null)
  const pathB = useRef(null)
  const textA = useRef(null)
  const textB = useRef(null)
  const measureA = useRef(null)
  const measureB = useRef(null)
  const rootRef = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let copyA = measureA.current?.getComputedTextLength() || 1200
    let copyB = measureB.current?.getComputedTextLength() || 1200
    document.fonts?.ready
      .then(() => {
        copyA = measureA.current?.getComputedTextLength() || copyA
        copyB = measureB.current?.getComputedTextLength() || copyB
      })
      .catch(() => {})

    let raf = 0
    let last = performance.now()
    let pos = 0
    let dir = 1
    let bend = 0
    let bendV = 0
    let lastScroll = window.scrollY
    let visible = true
    let drawnBend = NaN

    const apply = () => {
      // re-shaping the paths re-lays out both text runs, so skip it while the bend is at rest
      if (!(Math.abs(bend - drawnBend) < 0.05)) {
        drawnBend = bend
        pathA.current?.setAttribute('d', pathFor(H * 0.36, bend))
        pathB.current?.setAttribute('d', pathFor(H * 0.74, -bend * 0.8))
      }
      textA.current?.setAttribute('startOffset', String(wrap(pos, copyA)))
      textB.current?.setAttribute('startOffset', String(wrap(-pos * 0.8, copyB)))
    }

    function tick(now) {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const y = window.scrollY
      let vel = window.siteLenis?.velocity
      if (typeof vel !== 'number' || Number.isNaN(vel)) vel = (y - lastScroll) / Math.max(dt, 1 / 120) / 60
      lastScroll = y
      if (Math.abs(vel) > 0.3) dir = vel > 0 ? 1 : -1
      const target = Math.max(-220, Math.min(220, vel * 9))
      bendV += ((target - bend) * 120 - bendV * 14) * dt
      bend += bendV * dt
      pos += dir * (speed + Math.min(600, Math.abs(vel) * 40)) * dt
      apply()
      if (visible) raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf && !reduce) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    if (rootRef.current) io.observe(rootRef.current)
    if (reduce) apply()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [speed])

  const repeated = Array.from({ length: COPIES }, () => items).flat()

  return (
    <div ref={rootRef} className={`relative w-full select-none overflow-hidden ${className}`} role="img" aria-label={items.join(', ')}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-[160%] -translate-x-[18%] md:w-full md:translate-x-0" aria-hidden="true">
        <defs>
          <path id={`bm-a-${uid}`} ref={pathA} d={pathFor(H * 0.36, 0)} />
          <path id={`bm-b-${uid}`} ref={pathB} d={pathFor(H * 0.74, 0)} />
        </defs>
        <text ref={measureA} x={-9999} y={-9999} className="font-display" fontSize={92} fontWeight={700} opacity={0}>
          <Words items={items} />
        </text>
        <text ref={measureB} x={-9999} y={-9999} className="font-mono" fontSize={58} fontWeight={500} opacity={0}>
          <Words items={items} outline />
        </text>
        <text className="font-display" fontSize={92} fontWeight={700} dominantBaseline="middle">
          <textPath ref={textA} href={`#bm-a-${uid}`}>
            <Words items={repeated} />
          </textPath>
        </text>
        <text className="font-mono" fontSize={58} fontWeight={500} letterSpacing={4} dominantBaseline="middle">
          <textPath ref={textB} href={`#bm-b-${uid}`}>
            <Words items={repeated} outline />
          </textPath>
        </text>
      </svg>
    </div>
  )
}
