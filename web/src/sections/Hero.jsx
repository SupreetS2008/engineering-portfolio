import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import BlurHighlight, { plain } from '../components/BlurHighlight'
import MagnetLines from '../components/rb/MagnetLines'
import SplitFlapText from '../components/rb/SplitFlapText'
import TechText from '../components/rb/TechText'
import { profile } from '../data'
import { printResume, useMediaQuery } from './Chrome'
import { HeroJet } from './Jets'

const clockTime = () =>
  new Date().toLocaleTimeString('en-US', { hour12: false, timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit', second: '2-digit' })

function Clock() {
  const [t, setT] = useState(clockTime)
  useEffect(() => {
    const id = setInterval(() => setT(clockTime()), 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="tabular-nums">{t} CST</span>
}

export default function Hero({ ready }) {
  const reduce = useReducedMotion()
  // one WebGL jet at a time: the desktop column or the mobile slot, never both
  const wide = useMediaQuery('(min-width: 64rem)')
  const rise = (d) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: ready ? { opacity: 1, y: 0 } : {},
    transition: { duration: 0.9, delay: d, ease: [0.2, 0.8, 0.2, 1] },
  })

  return (
    <section id="top" className="relative min-h-[100svh] overflow-hidden border-b border-white/15 pt-14">
      {/* React Bits · MagnetLines field */}
      <div className="absolute inset-0 opacity-70">
        {ready && (
          <MagnetLines
            lineColor="rgba(255,255,255,0.32)"
            accentColor="#ffffff"
            spacing={34}
            lineWidth={1.25}
            lineHeight={16}
            mode="orbit"
            shape="line"
            radius={220}
            fade={0.7}
            edgeFade={0.35}
            stretch={0.6}
            idle
          />
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_55%,rgba(5,5,5,.92)_0%,rgba(5,5,5,.55)_45%,transparent_75%)]" />

      <div className="pointer-events-none relative mx-auto grid min-h-[calc(100svh-3.5rem)] max-w-[1400px] grid-cols-1 px-5 sm:px-8 lg:grid-cols-[1.1fr_0.9fr]">
        {/* left: identity */}
        <div className="flex flex-col justify-center py-16 lg:py-10">
          <motion.div {...rise(0.1)} className="label mb-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-white/55">
            <span className="flex items-center gap-2 text-white">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              Seeking Summer 2027 internships
            </span>
            <span>Texas A&M · Class of {profile.classOf}</span>
          </motion.div>

          {/* React Bits · TechText: hover a letter for its outline and frame, drag it off the baseline, click to kick it */}
          <h1 className="font-display font-semibold leading-none tracking-[-0.045em]">
            <span className="sr-only">
              {profile.first} {profile.last}
            </span>
            {/* TechText insets the word by 5% of its box; the negative margin lines it up with the column */}
            <motion.span {...rise(0.2)} aria-hidden="true" className="pointer-events-auto block h-[clamp(5.2rem,15vw,12.5rem)]" style={{ marginLeft: '-5.27%', width: '105.27%' }}>
              {ready && <TechText text={profile.first} bleed={120} align="left" fontWeight={600} fontSize={210} letterSpacing={-0.045} color="#ffffff" accentColor="rgba(255,255,255,0.85)" intro="assemble" introDuration={1.8} guides speed={0.8} />}
            </motion.span>
            <motion.span {...rise(0.35)} aria-hidden="true" className="pointer-events-auto -mt-[2%] block h-[clamp(3.8rem,10.5vw,9rem)]" style={{ marginLeft: '-5.27%', width: '105.27%' }}>
              {ready && <TechText text={profile.last} bleed={120} align="left" fontWeight={600} fontSize={150} letterSpacing={-0.045} color="rgba(255,255,255,0.62)" accentColor="rgba(255,255,255,0.75)" intro="metrics" introDuration={2.4} sweep={false} specks={10} />}
            </motion.span>
          </h1>

          <motion.div {...rise(0.5)} className="pointer-events-auto mt-8 flex flex-wrap items-center gap-4">
            <span className="label text-white/45">Discipline /</span>
            <SplitFlapText
              words={profile.disciplines}
              fontSize={typeof window !== 'undefined' && window.innerWidth < 640 ? 15 : 22}
              padTo={15}
              tileColor="#0c0c0c"
              textColor="#ffffff"
              tileRadius={2}
              gap={3}
              cycleDelay={2200}
              tileStyle="board"
              glare={0.15}
            />
          </motion.div>

          <motion.p {...rise(0.65)} className="mt-8 max-w-xl text-lg leading-relaxed text-white/65 sm:text-xl">
            {/* Blur highlight: words blur in, then key phrases get a sweeping white bar */}
            {ready ? <BlurHighlight as="span" text={profile.tagline} delay={0.9} /> : plain(profile.tagline)}
          </motion.p>

          <motion.div {...rise(0.8)} className="pointer-events-auto mt-10 flex flex-wrap gap-3">
            <a href="#projects" className="label group flex items-center gap-3 bg-white px-6 py-4 text-black transition-transform hover:-translate-y-0.5">
              View the work <span className="transition-transform group-hover:translate-x-1">→</span>
            </a>
            <button onClick={printResume} className="label border border-white/60 px-6 py-4 text-white transition-colors hover:bg-white hover:text-black">
              Résumé ↓
            </button>
            <a href={`mailto:${profile.email}`} className="label border border-white/25 px-6 py-4 text-white/80 transition-colors hover:border-white hover:text-white">
              Email
            </a>
          </motion.div>
          <div className="pointer-events-auto relative mt-10 h-[44vh] lg:hidden">{!wide && <HeroJet />}</div>
        </div>

        {/* right: the drawing */}
        <div className="relative hidden items-center justify-center lg:flex">
          <div className="pointer-events-auto h-[78vh] max-h-[760px] w-full">{wide && <HeroJet />}</div>
          <div className="label absolute bottom-16 right-0 text-right text-[10px] text-white/45">
            FIG. 01 — F-22A HIDDEN-LINE RENDER
            <br />
            DRAG TO ROTATE
          </div>
        </div>
      </div>

      {/* bottom telemetry strip */}
      <div className="label absolute inset-x-0 bottom-0 hidden border-t border-white/15 bg-ink/70 text-[10px] text-white/45 backdrop-blur sm:block">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-8 py-3">
          <span>30.6187° N · 96.3365° W</span>
          <span>HDG 270 · ALT 0367 FT</span>
          <Clock />
          <span className="flex items-center gap-2">
            Scroll <span className="inline-block animate-bounce">↓</span>
          </span>
        </div>
      </div>
    </section>
  )
}
