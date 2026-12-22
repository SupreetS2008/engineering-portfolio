import BlurHighlight from '../components/BlurHighlight'
import CountUp from '../components/rb/CountUp'
import { process, profile, stats } from '../data'
import { SectionHead } from './Chrome'

export default function About() {
  return (
    <section id="about" className="relative mx-auto max-w-[1400px] px-5 pb-10 pt-28 sm:px-8 sm:pt-36">
      <SectionHead n="01" kicker="Pilot briefing" title="WHO I AM" />

      <div className="grid gap-16 md:grid-cols-[180px_1fr] md:gap-10">
        <div className="label hidden text-white/35 md:block">
          <div className="sticky top-28 space-y-2">
            <div>Ref. / About</div>
            <div className="h-px w-10 bg-white/30" />
            <div>{profile.location}</div>
          </div>
        </div>
        <div>
          {/* Blur highlight: the paragraph blurs in, then its key phrases are highlighted */}
          <BlurHighlight
            text={profile.about}
            stagger={0.03}
            className="font-display text-[clamp(1.6rem,3.4vw,3rem)] font-medium leading-[1.2] tracking-[-0.02em] text-white/90"
          />

          <div className="mt-10 flex flex-wrap gap-2">
            {profile.interests.map((i) => (
              <span key={i} className="label border border-white/25 px-3 py-1.5 text-white/75">
                {i}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Stats: React Bits · CountUp */}
      <div className="mt-24 grid grid-cols-2 border-l border-t border-white/20 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className="corners relative border-b border-r border-white/20 p-6 sm:p-8">
            <div className="label text-[10px] text-white/35">DATA {String(i + 1).padStart(2, '0')}</div>
            <div className="mt-6 font-display text-5xl font-semibold tabular-nums tracking-tight sm:text-7xl">
              <CountUp to={s.value} decimals={s.decimals} duration={2.2} suffix={s.suffix} />
            </div>
            <div className="label mt-3 text-white/55">{s.label}</div>
          </div>
        ))}
      </div>

      {/* How I engineer */}
      <div className="mt-28">
        <div className="label mb-8 flex items-center gap-4 text-white/50">
          <span className="text-white">Method</span>
          <span className="h-px flex-1 bg-white/20" />
          <span>How I engineer</span>
        </div>
        <ol className="grid gap-px bg-white/15 md:grid-cols-4">
          {process.map((p) => (
            <li key={p.step} className="group relative bg-ink p-7 transition-colors hover:bg-white hover:text-black">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-sm text-white/40 group-hover:text-black/50">{p.step}</span>
                <span className="font-mono text-lg">→</span>
              </div>
              <h3 className="mt-10 font-display text-3xl font-semibold tracking-tight">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/60 group-hover:text-black/70">{p.body}</p>
              <p className="label mt-6 border-t border-dashed border-white/20 pt-3 text-[10px] text-white/45 group-hover:border-black/30 group-hover:text-black/60">
                e.g. {p.example}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
