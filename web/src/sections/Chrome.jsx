import { motion, useScroll, useSpring } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import DecryptedText from '../components/rb/DecryptedText'
import { profile } from '../data'

export const NAV = [
  { id: 'about', n: '01', label: 'About' },
  { id: 'projects', n: '02', label: 'Projects' },
  { id: 'experience', n: '03', label: 'Experience' },
  { id: 'skills', n: '04', label: 'Skills' },
  { id: 'contact', n: '05', label: 'Contact' },
]

export const printResume = () => window.print()

/** Live result of a CSS media query. */
export function useMediaQuery(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setMatch(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [query])
  return match
}

/**
 * Flips to true (once) when the ref'd element comes within `margin` of view, so heavy
 * children (WebGL, galleries) mount just before they are seen. `scroller` is a selector
 * for a scrolling ancestor to measure against (e.g. the case-study panel).
 */
export function useNearViewport(margin = '600px', scroller) {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const root = scroller ? el.closest(scroller) : null
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { root, rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [near, margin, scroller])
  return [ref, near]
}

export function Nav() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    NAV.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  return (
    <header className="screen-only fixed inset-x-0 top-0 z-50 border-b border-white/15 bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-5 sm:px-8">
        <a href="#top" className="label flex items-center gap-3 text-white" aria-label="Back to top">
          <span className="grid h-7 w-7 place-items-center border border-white/60 text-[10px] tracking-normal">SS</span>
          <span className="hidden sm:inline">Supreet S. / Engineering</span>
        </a>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Sections">
          {NAV.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`label px-3 py-2 transition-colors ${active === s.id ? 'text-white' : 'text-white/45 hover:text-white'}`}
            >
              <span className="mr-1.5 text-white/35">{s.n}</span>
              <DecryptedText text={s.label} animateOn="hover" speed={35} maxIterations={8} characters="01#/<>[]=+-*" />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={printResume} className="label hidden border border-white px-3 py-2 text-white transition-colors hover:bg-white hover:text-black sm:block">
            Résumé ↓
          </button>
          <button
            className="label border border-white/40 px-3 py-2 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="border-t border-white/15 bg-ink px-5 pb-4 md:hidden" aria-label="Sections">
          {NAV.map((s) => (
            <a key={s.id} href={`#${s.id}`} onClick={() => setOpen(false)} className="label flex justify-between border-b border-white/10 py-3 text-white/80">
              <span>{s.label}</span>
              <span className="text-white/35">{s.n}</span>
            </a>
          ))}
          <button onClick={printResume} className="label mt-3 w-full border border-white py-3">
            Résumé ↓
          </button>
        </nav>
      )}
      <motion.div className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-white" style={{ scaleX }} />
    </header>
  )
}

/** Section heading styled like a drawing-sheet label. */
export function SectionHead({ n, kicker, title, children }) {
  return (
    <div className="mb-14 grid gap-6 border-t border-white/20 pt-6 md:grid-cols-[180px_1fr] md:gap-10">
      <div className="label flex gap-4 text-white/50 md:flex-col md:gap-1">
        <span className="text-white">§ {n}</span>
        <span>{kicker}</span>
      </div>
      <div>
        <h2 className="font-display text-[clamp(2.4rem,6vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.03em]">
          <DecryptedText text={title} animateOn="view" sequential revealDirection="start" speed={28} characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" />
        </h2>
        {children && <div className="mt-5 max-w-2xl text-base leading-relaxed text-white/60 sm:text-lg">{children}</div>}
      </div>
    </div>
  )
}

export function Footer() {
  const year = new Date().getFullYear()
  const cells = [
    ['Drawn by', profile.name],
    ['Institution', profile.school],
    ['Class', profile.classOf],
    ['Scale', '1 : 1'],
    ['Sheet', '01 of 01'],
    ['Rev', `${year}.12`],
  ]
  return (
    <footer className="screen-only relative z-10 border-t border-white/20 bg-ink">
      <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
        <div className="grid grid-cols-2 border border-white/30 sm:grid-cols-3 lg:grid-cols-6">
          {cells.map(([k, v]) => (
            <div key={k} className="border-b border-r border-white/20 p-3 last:border-r-0">
              <div className="label text-[9px] text-white/40">{k}</div>
              <div className="mt-1 font-mono text-xs text-white">{v}</div>
            </div>
          ))}
        </div>
        <div className="label mt-6 flex flex-wrap items-center justify-between gap-4 text-white/40">
          <span>© {year} {profile.name}</span>
          <span className="flex flex-wrap gap-5">
            <a className="hover:text-white" href={`mailto:${profile.email}`}>Email</a>
            <a className="hover:text-white" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="hover:text-white" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
            <a className="hover:text-white" href="fly.html#home">Flight sim ↗</a>
            <a className="hover:text-white" href="credits.html">Credits</a>
          </span>
        </div>
      </div>
    </footer>
  )
}
