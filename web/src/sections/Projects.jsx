import { AnimatePresence, motion } from 'motion/react'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import BlueprintJet from '../components/BlueprintJet'
import BlurHighlight, { plain } from '../components/BlurHighlight'
import Schematic from '../components/Schematics'
import TwistingGallery from '../components/TwistingGallery'
import DecryptedText from '../components/rb/DecryptedText'
import TiltedCard from '../components/rb/TiltedCard'
import { projects } from '../data'
import { SectionHead, useNearViewport } from './Chrome'

const featured = projects.filter((p) => p.featured)
const rest = projects.filter((p) => !p.featured)
const pad2 = (n) => String(n).padStart(2, '0')

// Memoised so opening/closing a case study doesn't re-render every card and its effects.
const FeaturedCard = memo(function FeaturedCard({ p, index, onOpen }) {
  // the CAD wireframe is a WebGL canvas: only create it as the card nears the viewport
  const [mediaRef, near] = useNearViewport()
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
      className="grid items-center gap-8 border-t border-white/20 py-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16"
    >
      <div className={index % 2 ? 'lg:order-2' : ''}>
        {/* React Bits · TiltedCard */}
        <TiltedCard
          containerHeight="clamp(260px, 32vw, 420px)"
          imageHeight="100%"
          imageWidth="100%"
          rotateAmplitude={9}
          scaleOnHover={1.03}
          radius={2}
          glare={0.35}
          shadow={0.6}
          showTooltip={false}
          gyroscope={false}
          onClick={() => onOpen(p)}
          altText={`Open ${p.title} case study`}
          captionText={`Open ${p.title} case study`}
        >
          <div ref={mediaRef} className="bp-grid absolute inset-0 grid place-items-center">
            {p.cad ? (
              near && <BlueprintJet src={p.cad.src} zUp={p.cad.zUp} interactive={false} grid={false} label={`${p.title} CAD wireframe`} className="absolute inset-0" pitch={18} speed={0.25} edgeAngle={30} zoom={1.15 * (p.cad.zoom ?? 1)} />
            ) : p.hero ? (
              <HeroMedia hero={p.hero} />
            ) : p.image ? (
              <img src={p.image} alt={p.imageAlt} loading="lazy" decoding="async" className={`h-[78%] w-[86%] object-contain ${p.imageFull ? '' : 'grayscale contrast-125'}`} />
            ) : (
              <Schematic kind={p.schematic} className="h-[78%] w-[86%]" />
            )}
            <span className="label absolute left-4 top-4 text-[10px] text-white/60">{p.code}</span>
            <span className="label absolute right-4 top-4 text-[10px] text-white/40">{p.date}</span>
            <span className="label absolute bottom-4 left-4 text-[10px] text-white/40">DWG · {p.title.toUpperCase()}</span>
            <span className="label absolute bottom-4 right-4 text-[10px] text-white">Open ↗</span>
          </div>
        </TiltedCard>
      </div>

      <div>
        <div className="label flex items-center gap-3 text-white/50">
          <span className="whitespace-nowrap text-white">{p.code}</span>
          <span className="h-px w-8 bg-white/30" />
          <span>{p.category}</span>
        </div>
        <h3 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.03em]">
          <DecryptedText text={p.title} animateOn="hover" speed={30} maxIterations={8} characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" />
        </h3>
        <BlurHighlight text={p.summary} stagger={0.018} className="mt-5 max-w-xl text-lg leading-relaxed text-white/65" />
        <dl className="mt-8 grid grid-cols-3 border-l border-t border-white/20">
          {p.stats.map((s) => {
            const [head, ...rest] = s.split(' ')
            return (
              <div key={s} className="border-b border-r border-white/20 p-4">
                <dt className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{head}</dt>
                <dd className="label mt-1 text-[10px] text-white/50">{rest.join(' ')}</dd>
              </div>
            )
          })}
        </dl>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button onClick={() => onOpen(p)} className="label group flex items-center gap-3 bg-white px-5 py-3 text-black">
            Read case study <span className="transition-transform group-hover:translate-x-1">→</span>
          </button>
          <span className="label text-[10px] text-white/40">{p.tools.join(' · ')}</span>
        </div>
      </div>
    </motion.article>
  )
})

const IndexRow = memo(function IndexRow({ p, onOpen }) {
  return (
    <motion.li initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
      <button
        onClick={() => onOpen(p)}
        className="group grid w-full grid-cols-[64px_1fr_auto] items-center gap-4 border-b border-white/15 py-6 text-left transition-colors hover:bg-white hover:text-black sm:grid-cols-[90px_1fr_1fr_160px_40px] sm:px-4"
      >
        <span className="font-mono text-xs text-white/45 group-hover:text-black/50">{p.code}</span>
        <span className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{p.title}</span>
        <span className="hidden text-sm text-white/55 group-hover:text-black/70 sm:block">{plain(p.summary)}</span>
        <span className="label hidden text-[10px] text-white/45 group-hover:text-black/60 sm:block">{p.category}</span>
        <span className="font-mono text-lg transition-transform group-hover:translate-x-1">↗</span>
      </button>
    </motion.li>
  )
})

// Real interface screens shown in place of a schematic: a row of phone screens, or one full-bleed screen/photo.
function HeroMedia({ hero, large = false }) {
  if (hero.kind === 'phones') {
    return (
      <div className="absolute inset-0 flex items-center justify-center gap-[3%] px-[6%] pt-[4%]">
        {hero.shots.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={hero.alts?.[i] ?? ''}
            loading="lazy"
            decoding="async"
            className={`h-auto max-h-[92%] min-w-0 rounded-[14%/6.5%] border border-white/30 object-contain shadow-[0_18px_40px_rgba(0,0,0,0.6)] ${i === 1 ? (large ? 'w-[26%]' : 'w-[30%]') + ' z-10 -translate-y-[3%]' : (large ? 'w-[22%]' : 'w-[25%]') + ' opacity-80'}`}
          />
        ))}
      </div>
    )
  }
  return (
    <>
      <img src={hero.src} alt={hero.alt ?? ''} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: hero.pos ?? '50% 50%' }} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40" />
    </>
  )
}

/* A gallery section: twisting column on the left, the centred screen's caption on the right. */
function TwistGallerySection({ g, onOpen }) {
  const [i, setI] = useState(0)
  const api = useRef(null)
  const [ref, near] = useNearViewport('400px', '[data-lenis-prevent]')
  const phone = g.kind === 'phone'
  const it = g.items[i] ?? g.items[0]
  const frame = `bp-grid border border-white/15 ${phone ? 'h-[34rem]' : 'h-[32rem]'}`
  return (
    <div ref={ref} className={`mt-5 grid gap-6 ${phone ? 'md:grid-cols-[1fr_230px] md:items-center' : ''}`}>
      {/* galleries below the fold of the panel mount as they approach, not while it slides in */}
      {!near ? <div className={frame} /> : <TwistingGallery
        images={g.items.map((x) => ({ src: x.src, alt: x.caption }))}
        ariaLabel={`${g.title}: ${g.items.length} screens`}
        apiRef={api}
        className={frame}
        itemWidth={phone ? 176 : 560}
        aspectRatio={phone ? 0.46 : 1.6}
        gap={phone ? 44 : 56}
        borderRadius={phone ? 22 : 6}
        fit={phone ? 'cover' : 'contain'}
        grayscale={0}
        sway={phone ? 0.28 : 0.14}
        twistMin={phone ? 200 : 160}
        twistMax={phone ? 290 : 220}
        tileClassName="border border-white/25 bg-black"
        onIndexChange={setI}
        onItemClick={onOpen}
      />}
      <div aria-live="polite" className={phone ? '' : 'grid gap-x-8 gap-y-4 sm:grid-cols-[auto_1fr_auto] sm:items-center'}>
        <div className="font-mono text-4xl tabular-nums text-white">
          {pad2(i + 1)}
          <span className="text-white/30"> / {pad2(g.items.length)}</span>
        </div>
        <p className={`label text-[10px] leading-relaxed text-white/70 ${phone ? 'mt-4' : ''}`}>{it.caption}</p>
        <div className={`flex gap-2 ${phone ? 'mt-6' : ''}`}>
          <button onClick={() => api.current?.step(-1)} className="label border border-white/30 px-3 py-2 hover:bg-white hover:text-black" aria-label="Previous screen">↑ Prev</button>
          <button onClick={() => api.current?.step(1)} className="label border border-white/30 px-3 py-2 hover:bg-white hover:text-black" aria-label="Next screen">Next ↓</button>
          <button onClick={() => onOpen(i)} className="label border border-white/30 px-3 py-2 hover:bg-white hover:text-black">Enlarge</button>
        </div>
        <p className={`label text-[9px] leading-relaxed text-white/35 ${phone ? 'mt-4' : 'sm:col-span-3'}`}>Drag or swipe the column · click the centre screen to enlarge</p>
      </div>
    </div>
  )
}

function CaseStudy({ p, onClose }) {
  const closeRef = useRef(null)
  const [mi, setMi] = useState(0)
  const [lb, setLb] = useState(null) // { g: gallery index, i: shot index }
  const phoneG = p.gallery?.findIndex((g) => g.kind === 'phone') ?? -1
  const lbRef = useRef(null)
  lbRef.current = lb
  const model = p.models?.[mi] ?? p.cad
  const stepLb = useCallback(
    (d) =>
      setLb((cur) => {
        if (!cur) return cur
        const n = p.gallery[cur.g].items.length
        return { ...cur, i: (cur.i + d + n) % n }
      }),
    [p]
  )
  useEffect(() => {
    const prev = document.activeElement
    closeRef.current?.focus()
    window.siteLenis?.stop()
    // lets 3D views behind the panel pause while it is open
    document.documentElement.dataset.caseStudy = 'open'
    window.dispatchEvent(new Event('casestudychange'))
    const onKey = (e) => {
      if (lbRef.current) {
        if (e.key === 'Escape') setLb(null)
        else if (e.key === 'ArrowRight') stepLb(1)
        else if (e.key === 'ArrowLeft') stepLb(-1)
        return
      }
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.siteLenis?.start()
      delete document.documentElement.dataset.caseStudy
      window.dispatchEvent(new Event('casestudychange'))
      prev?.focus?.()
    }
  }, [onClose, stepLb])

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex justify-end bg-black/70 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.article
        role="dialog"
        aria-modal="true"
        aria-labelledby="cs-title"
        className="relative h-full w-full max-w-3xl overflow-y-auto overscroll-contain border-l border-white/25 bg-ink"
        data-lenis-prevent
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/15 bg-ink/90 px-6 py-4 backdrop-blur sm:px-10">
          <span className="label text-white/50">
            {p.code} · Case study
          </span>
          <button ref={closeRef} onClick={onClose} className="label border border-white/40 px-3 py-2 hover:bg-white hover:text-black">
            Close ✕
          </button>
        </div>

        <div className={`bp-grid relative grid place-items-center border-b border-white/15 ${!model && p.hero?.kind === 'phones' ? 'h-[26rem] sm:h-[32rem]' : 'h-72 sm:h-96'}`}>
          {model ? (
            <BlueprintJet key={model.src} src={model.src} zUp={model.zUp} label={`${p.title} ${model.label}, drag to rotate`} className="absolute inset-0" pitch={20} speed={0.2} edgeAngle={30} zoom={model.zoom ?? 1} />
          ) : p.hero?.kind === 'phones' && phoneG >= 0 ? (
            /* Twisting gallery: every app screen drifts through the header; click the centred one to enlarge */
            <TwistingGallery
              images={p.gallery[phoneG].items.map((it) => ({ src: it.src, alt: it.caption }))}
              ariaLabel={`${p.title} app screens`}
              className="absolute inset-0"
              itemWidth={128}
              aspectRatio={0.46}
              gap={30}
              borderRadius={18}
              grayscale={1}
              sway={0.32}
              depth={120}
              autoScroll={34}
              tileClassName="border border-white/30 bg-black"
              onItemClick={(i) => setLb({ g: phoneG, i })}
            />
          ) : p.hero ? (
            <HeroMedia hero={p.hero} large />
          ) : p.image ? (
            p.imageIcon ? (
              <img src={p.image} alt={p.imageAlt} decoding="async" className="h-[62%] max-w-[62%] rounded-[22%] object-contain" />
            ) : p.imageFull ? (
              <a href={p.image} target="_blank" rel="noreferrer" className="grid h-[88%] w-[92%] place-items-center" title="Open full-size drawing">
                <img src={p.image} alt={p.imageAlt} decoding="async" className="max-h-full max-w-full object-contain" />
              </a>
            ) : (
              <img src={p.image} alt={p.imageAlt} decoding="async" className="h-[80%] w-[85%] object-contain grayscale contrast-125" />
            )
          ) : (
            <Schematic kind={p.schematic} className="h-[80%] w-[85%]" />
          )}
          {model && <span className="label pointer-events-none absolute bottom-3 left-6 text-[9px] text-white/50">{model.label} · drag to rotate</span>}
          {!model && p.hero && <span className="label pointer-events-none absolute bottom-3 left-6 z-10 text-[9px] text-white/70">{p.hero.credit}</span>}
          {!p.cad && !p.hero && p.image && <span className="label absolute bottom-3 left-6 text-[9px] text-white/40">{p.imageCredit ?? 'Image from linked public repository'}</span>}
        </div>
        {p.models && (
          <div className="flex flex-wrap gap-px border-b border-white/15 bg-white/15" role="tablist" aria-label="3D models">
            {p.models.map((m, i) => (
              <button key={m.src} role="tab" aria-selected={i === mi} onClick={() => setMi(i)} className={`label flex-1 px-3 py-3 text-[9px] transition ${i === mi ? 'bg-white text-black' : 'bg-ink text-white/60 hover:text-white'}`}>
                {pad2(i + 1)} · {m.short ?? m.label}
              </button>
            ))}
          </div>
        )}

        <div className="px-6 py-10 sm:px-10">
          <div className="label text-white/50">
            {p.category} · {p.date}
          </div>
          <h3 id="cs-title" className="mt-4 font-display text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">
            {p.title}
          </h3>
          <BlurHighlight text={p.summary} stagger={0.015} delay={0.45} className="mt-5 text-xl leading-relaxed text-white/70" />

          <dl className="mt-8 grid grid-cols-3 border-l border-t border-white/20">
            {p.stats.map((s) => (
              <div key={s} className="border-b border-r border-white/20 p-4">
                <dd className="label text-[10px] leading-relaxed text-white/80">{s}</dd>
              </div>
            ))}
          </dl>

          {p.specs && (
            <dl className="mt-px grid grid-cols-2 border-l border-white/20 sm:grid-cols-3">
              {p.specs.map(([k, v]) => (
                <div key={k} className="border-b border-r border-white/20 p-4">
                  <dt className="label text-[9px] text-white/40">{k}</dt>
                  <dd className="mt-1 font-mono text-xs text-white">{v}</dd>
                </div>
              ))}
            </dl>
          )}

          <Block label="Context">
            <BlurHighlight as="span" text={p.context} stagger={0.008} delay={0.6} />
          </Block>
          {p.drawing && (
            <figure className="mt-10">
              <a href={p.drawing.src} target="_blank" rel="noreferrer" className="block border border-white/20 bg-white p-2" title="Open full-size drawing">
                <img src={p.drawing.src} alt={p.drawing.alt} loading="lazy" decoding="async" className="w-full" />
              </a>
              <figcaption className="label mt-3 text-[9px] text-white/50">{p.drawing.caption} · click to enlarge</figcaption>
            </figure>
          )}
          {p.notes && <Block label={p.notes.label}>{p.notes.body}</Block>}
          {p.photos && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {p.photos.map((ph) => (
                <figure key={ph.src}>
                  <a href={ph.src} target="_blank" rel="noreferrer" className="block border border-white/20" title="Open full-size photo">
                    <img src={ph.src} alt={ph.alt} loading="lazy" decoding="async" style={{ objectPosition: ph.pos ?? '50% 50%' }} className={`aspect-[4/3] w-full transition duration-500 ${ph.contain ? 'bg-white object-contain p-4' : 'object-cover grayscale hover:grayscale-0'}`} />
                  </a>
                  <figcaption className="label mt-2 text-[9px] leading-relaxed text-white/50">{ph.caption}</figcaption>
                </figure>
              ))}
            </div>
          )}
          {p.gallery?.map((g, gi) => (
            <section key={g.title} className="mt-10 border-t border-white/15 pt-6">
              <div className="flex items-baseline justify-between gap-4">
                <h4 className="label text-white/45">{g.title}</h4>
                <span className="label text-[9px] text-white/35">{g.items.length} screens · drag to browse</span>
              </div>
              {g.note && <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60">{g.note}</p>}
              <TwistGallerySection g={g} onOpen={(i) => setLb({ g: gi, i })} />
            </section>
          ))}
          <Block label="My contribution">
            <ol className="space-y-4">
              {p.contribution.map((c, i) => (
                <li key={i} className="grid grid-cols-[36px_1fr] gap-2">
                  <span className="font-mono text-xs text-white/40">{pad2(i + 1)}</span>
                  <span>{c}</span>
                </li>
              ))}
            </ol>
          </Block>
          <Block label="Status">{p.status}</Block>
          <Block label="Tools">
            <div className="flex flex-wrap gap-2">
              {p.tools.map((t) => (
                <span key={t} className="label border border-white/25 px-3 py-1.5 text-[10px]">
                  {t}
                </span>
              ))}
            </div>
          </Block>
          {p.links.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-3">
              {p.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="label bg-white px-5 py-3 text-black">
                  {l.label} ↗
                </a>
              ))}
            </div>
          )}
        </div>
      </motion.article>
      <AnimatePresence>
        {lb && <Lightbox key="lb" g={p.gallery[lb.g]} i={lb.i} onStep={stepLb} onClose={() => setLb(null)} />}
      </AnimatePresence>
    </motion.div>
  )
}

/* Full-screen viewer for one gallery screen; click anywhere outside the image to close. */
function Lightbox({ g, i, onStep, onClose }) {
  const it = g.items[i]
  const go = (d) => (e) => {
    e.stopPropagation()
    onStep(d)
  }
  return (
    <motion.div
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black/95 p-4 sm:p-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        e.stopPropagation()
        onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Screenshot viewer"
    >
      <div className="flex w-full max-w-6xl items-center justify-between pb-4">
        <span className="label text-[10px] text-white/50">{g.title} · {pad2(i + 1)} / {pad2(g.items.length)}</span>
        <button className="label border border-white/40 px-3 py-2 hover:bg-white hover:text-black">Close ✕</button>
      </div>
      <div className="flex min-h-0 w-full max-w-6xl flex-1 items-center gap-3">
        <button onClick={go(-1)} className="label shrink-0 border border-white/30 px-3 py-6 hover:bg-white hover:text-black" aria-label="Previous screen">←</button>
        <img key={it.src} src={it.src} alt={it.caption} onClick={(e) => e.stopPropagation()} className={`mx-auto max-h-full min-w-0 object-contain border border-white/20 ${g.kind === 'phone' ? 'rounded-[28px]' : ''}`} />
        <button onClick={go(1)} className="label shrink-0 border border-white/30 px-3 py-6 hover:bg-white hover:text-black" aria-label="Next screen">→</button>
      </div>
      <p className="label mt-4 max-w-3xl text-center text-[10px] leading-relaxed text-white/70">{it.caption}</p>
    </motion.div>
  )
}

function Block({ label, children }) {
  return (
    <section className="mt-10 grid gap-3 border-t border-white/15 pt-6 sm:grid-cols-[150px_1fr]">
      <h4 className="label text-white/45">{label}</h4>
      <div className="leading-relaxed text-white/80">{children}</div>
    </section>
  )
}

export default function Projects() {
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])

  // deep link: #project-<id> opens that case study on load
  useEffect(() => {
    const id = location.hash.replace('#project-', '')
    const p = projects.find((x) => x.id === id)
    if (p) setOpen(p)
  }, [])

  return (
    <section id="projects" className="relative mx-auto max-w-[1400px] px-5 py-28 sm:px-8 sm:py-36">
      <SectionHead n="02" kicker="Flight log" title="SELECTED WORK">
        Design decisions, what I personally contributed, tools and results — click any drawing to open the full case study.
      </SectionHead>

      <div>
        {featured.map((p, i) => (
          <FeaturedCard key={p.id} p={p} index={i} onOpen={setOpen} />
        ))}
      </div>

      <div className="mt-24">
        <div className="label mb-4 flex items-center gap-4 text-white/50">
          <span className="text-white">Index</span>
          <span className="h-px flex-1 bg-white/20" />
          <span>Software · Hackathons · Web</span>
        </div>
        <ul className="border-t border-white/15">
          {rest.map((p) => (
            <IndexRow key={p.id} p={p} onOpen={setOpen} />
          ))}
        </ul>
      </div>

      <AnimatePresence>{open && <CaseStudy key={open.id} p={open} onClose={close} />}</AnimatePresence>
    </section>
  )
}
