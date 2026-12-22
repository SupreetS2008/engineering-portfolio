import { motion, useScroll } from 'motion/react'
import { useRef } from 'react'
import BlurHighlight, { plain } from '../components/BlurHighlight'
import BendingMarquee from '../components/BendingMarquee'
import Radar from '../components/rb/Radar'
import { education, experience, marquee, profile, skills } from '../data'
import { SectionHead, printResume, useNearViewport } from './Chrome'

const CONTACT_LINKS = [
  ['Email', profile.email, `mailto:${profile.email}`],
  ['LinkedIn', '/in/supreet-sudharshana', profile.linkedin],
  ['GitHub', '@SupreetS2008', profile.github],
]

export function Experience() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })

  return (
    <section id="experience" className="relative mx-auto max-w-[1400px] px-5 py-28 sm:px-8 sm:py-36">
      <SectionHead n="03" kicker="Mission timeline" title="EXPERIENCE" />

      <div ref={ref} className="relative md:ml-[220px]">
        {/* progress rail */}
        <div className="absolute bottom-0 left-[7px] top-0 w-px bg-white/15" />
        <motion.div className="absolute left-[7px] top-0 w-px origin-top bg-white" style={{ scaleY: scrollYProgress, height: '100%' }} />

        <ol className="space-y-2">
          {experience.map((e, i) => (
            <motion.li
              key={e.org}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-15%' }}
              transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              className="relative grid gap-3 pb-12 pl-12 sm:grid-cols-[200px_1fr] sm:gap-10"
            >
              <span className="absolute left-0 top-1.5 grid h-[15px] w-[15px] place-items-center border border-white bg-ink">
                <span className="h-[5px] w-[5px] bg-white" />
              </span>
              <div className="label pt-1 text-white/45">
                <div className="text-white">T+{String(i).padStart(2, '0')}</div>
                <div className="mt-1">{e.date}</div>
              </div>
              <div className="border-b border-white/10 pb-10">
                <h3 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{e.role}</h3>
                <div className="label mt-2 text-white/55">{e.org}</div>
                <BlurHighlight text={e.body} stagger={0.012} className="mt-4 max-w-2xl leading-relaxed text-white/70" />
              </div>
            </motion.li>
          ))}
        </ol>
      </div>

      <div className="mt-16 md:ml-[220px]">
        <div className="label mb-6 flex items-center gap-4 text-white/50">
          <span className="text-white">Education</span>
          <span className="h-px flex-1 bg-white/20" />
        </div>
        <div className="grid gap-px bg-white/15 md:grid-cols-3">
          {education.map((ed) => (
            <div key={ed.school} className="bg-ink p-6">
              <div className="label text-[10px] text-white/40">{ed.date}</div>
              <div className="mt-4 font-display text-xl font-semibold">{ed.school}</div>
              <div className="mt-2 text-sm text-white/60">{ed.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Skills() {
  return (
    <section id="skills" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <SectionHead n="04" kicker="Toolchain" title="SKILLS & TOOLS" />
      </div>

      <BendingMarquee items={marquee} className="my-6 border-y border-white/15" />

      <div className="mx-auto mt-16 grid max-w-[1400px] gap-px bg-white/15 px-5 sm:px-8 md:grid-cols-3">
        {skills.map((g, gi) => (
          <div key={g.group} className="bg-ink p-7">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-2xl font-semibold">{g.group}</h3>
              <span className="font-mono text-xs text-white/35">{String(gi + 1).padStart(2, '0')}</span>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li key={s} className="label border border-white/20 px-2.5 py-1.5 text-[10px] text-white/80 transition-colors hover:bg-white hover:text-black">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Contact() {
  // the radar is a WebGL2 canvas at the very bottom of the page: create it on approach
  const [ref, near] = useNearViewport()
  return (
    <section ref={ref} id="contact" className="relative overflow-hidden border-t border-white/15">
      {/* React Bits · Radar */}
      <div className="pointer-events-none absolute inset-0 opacity-45">
        {near && <Radar dpr={1.5} color="#ffffff" backgroundColor="transparent" targets={5} clutter={0.2} glow={0.6} scale={0.95} centerX={0.78} centerY={0.5} grain={0} />}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(5,5,5,.95)_0%,rgba(5,5,5,.7)_45%,transparent_80%)]" />

      <div className="relative mx-auto max-w-[1400px] px-5 py-28 sm:px-8 sm:py-40">
        <div className="label flex gap-4 text-white/50">
          <span className="text-white">§ 05</span>
          <span>Open channel</span>
        </div>
        <h2 className="mt-8 font-display text-[clamp(3rem,10vw,9rem)] font-semibold leading-[0.88] tracking-[-0.045em]">
          LET&apos;S BUILD
          <br />
          <span className="text-outline">SOMETHING.</span>
        </h2>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/65">
          Looking for {profile.seeking.toLowerCase()}. Reach out about engineering projects, research or technical collaboration.
        </p>

        <div className="mt-12 grid max-w-3xl gap-px bg-white/20 sm:grid-cols-2">
          {CONTACT_LINKS.map(([k, v, href]) => (
            <a
              key={k}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noreferrer' : undefined}
              className="group flex items-center justify-between bg-ink/90 p-6 transition-colors hover:bg-white hover:text-black"
            >
              <span>
                <span className="label block text-[10px] text-white/45 group-hover:text-black/50">{k}</span>
                <span className="mt-2 block font-mono text-sm">{v}</span>
              </span>
              <span className="font-mono text-xl transition-transform group-hover:translate-x-1">↗</span>
            </a>
          ))}
          <button onClick={printResume} className="group flex items-center justify-between bg-ink/90 p-6 text-left transition-colors hover:bg-white hover:text-black">
            <span>
              <span className="label block text-[10px] text-white/45 group-hover:text-black/50">Résumé</span>
              <span className="mt-2 block font-mono text-sm">Print / save as PDF</span>
            </span>
            <span className="font-mono text-xl">↓</span>
          </button>
        </div>
      </div>
    </section>
  )
}

/** Plain one-page résumé that replaces the site when printed. */
export function PrintResume() {
  const h = { fontSize: '11pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', borderBottom: '1px solid #000', margin: '12pt 0 6pt' }
  return (
    <div className="print-only" style={{ fontFamily: 'Helvetica, Arial, sans-serif', fontSize: '9.5pt', lineHeight: 1.35, color: '#000' }}>
      <div style={{ fontSize: '20pt', fontWeight: 700 }}>{profile.name}</div>
      <div>
        {profile.location} · {profile.email} · linkedin.com/in/supreet-sudharshana · github.com/SupreetS2008
      </div>
      <div style={h}>Education</div>
      {education.map((e) => (
        <div key={e.school}>
          <b>{e.school}</b> — {e.detail} <span style={{ float: 'right' }}>{e.date}</span>
        </div>
      ))}
      <div style={h}>Experience</div>
      {experience.map((e) => (
        <div key={e.org} style={{ marginBottom: '5pt' }}>
          <b>{e.role}</b>, {e.org} <span style={{ float: 'right' }}>{e.date}</span>
          <div>{plain(e.body)}</div>
        </div>
      ))}
      <div style={h}>Skills</div>
      {skills.map((g) => (
        <div key={g.group}>
          <b>{g.group}:</b> {g.items.join(', ')}
        </div>
      ))}
      <div>
        <b>Research interests:</b> {profile.interests.join(', ')}
      </div>
    </div>
  )
}
