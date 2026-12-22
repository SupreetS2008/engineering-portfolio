import { useEffect, useRef } from 'react'
import Lenis from 'lenis'

// Adapted from the SPADE site: Lenis smooth scrolling + smooth in-page anchor jumps.
export default function SmoothScroll({ children, paused }) {
  const lenisRef = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let lenis = null
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
      lenisRef.current = lenis
      window.siteLenis = lenis
      const loop = (t) => {
        lenis?.raf(t)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    }

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return
      const a = e.target?.closest?.('a[href^="#"]')
      if (!a) return
      const hash = a.getAttribute('href') || '#'
      // getElementById: querySelector throws on ids that aren't valid selectors (e.g. "#1-intro")
      const target = hash === '#' || hash === '#top' ? 0 : document.getElementById(hash.slice(1))
      if (target === null) return
      e.preventDefault()
      if (lenis) lenis.scrollTo(target, { offset: -64 })
      else if (typeof target === 'number') window.scrollTo({ top: 0, behavior: 'smooth' })
      else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 64 })
      history.replaceState(null, '', hash)
    }
    document.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('click', onClick)
      lenis?.destroy()
      lenisRef.current = null
      if (window.siteLenis === lenis) window.siteLenis = undefined
    }
  }, [])

  useEffect(() => {
    const l = lenisRef.current
    if (paused) {
      l?.stop()
      document.documentElement.style.overflow = 'hidden'
    } else {
      l?.start()
      document.documentElement.style.overflow = ''
    }
  }, [paused])

  return children
}
