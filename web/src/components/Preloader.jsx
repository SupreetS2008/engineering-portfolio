import { useEffect, useRef, useState } from 'react'

// Pre-flight checklist boot screen (structure adapted from the SPADE preloader).
const CHECKS = ['AVIONICS BUS', 'IMU ALIGN', 'GPS LOCK', 'HYDRAULICS', 'FLIGHT CONTROLS', 'PORTFOLIO']

export default function Preloader({ onDone }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const total = reduce ? 300 : 2200
  const [pct, setPct] = useState(0)
  const [exiting, setExiting] = useState(false)
  const done = useRef(false)
  const cb = useRef(onDone)
  cb.current = onDone

  const finish = () => {
    if (done.current) return
    done.current = true
    setPct(100)
    setExiting(true)
    window.setTimeout(() => cb.current(), reduce ? 50 : 850)
  }

  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / total)
      setPct(Math.round((1 - Math.pow(1 - t, 2.2)) * 100))
      if (t < 1) raf = requestAnimationFrame(tick)
      else finish()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const passed = Math.floor((pct / 100) * CHECKS.length)

  return (
    <div className="fixed inset-0 z-[100] select-none font-mono" onClick={finish} role="status" aria-live="polite" aria-label={`Loading ${pct}%`}>
      <div
        className="absolute inset-x-0 top-0 h-1/2 bg-ink transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)]"
        style={{ transform: exiting ? 'translateY(-100%)' : 'none' }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-ink transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)]"
        style={{ transform: exiting ? 'translateY(100%)' : 'none' }}
      />
      <div
        className="absolute inset-x-0 top-1/2 h-px origin-left bg-white transition-opacity duration-300"
        style={{ transform: `scaleX(${pct / 100})`, opacity: exiting ? 0 : 1 }}
      />
      <div className="bp-grid absolute inset-0 transition-opacity duration-300" style={{ opacity: exiting ? 0 : 0.5 }} />
      <div className="absolute inset-0 flex items-center justify-center transition-opacity duration-300" style={{ opacity: exiting ? 0 : 1 }}>
        <div className="w-[min(420px,86vw)] -translate-y-24 text-[11px] uppercase tracking-[0.25em] text-white/80">
          <p className="mb-6 text-white">◎ Pre-flight checklist · SS-2030</p>
          {CHECKS.map((c, i) => (
            <div key={c} className="flex justify-between border-b border-dashed border-white/15 py-1.5">
              <span className={i < passed ? 'text-white' : 'text-white/35'}>{c}</span>
              <span className={i < passed ? 'text-white' : 'text-white/35'}>{i < passed ? '[ OK ]' : i === passed ? '[ .. ]' : '[    ]'}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute bottom-8 left-6 text-[10px] uppercase tracking-[0.3em] text-white/50 transition-opacity sm:left-10" style={{ opacity: exiting ? 0 : 1 }}>
        Click to skip
      </div>
      <div
        className="absolute bottom-6 right-6 text-6xl tabular-nums text-white transition-opacity sm:right-10 sm:text-8xl"
        style={{ opacity: exiting ? 0 : 1 }}
      >
        {String(pct).padStart(3, '0')}
        <span className="text-white/40">%</span>
      </div>
    </div>
  )
}
