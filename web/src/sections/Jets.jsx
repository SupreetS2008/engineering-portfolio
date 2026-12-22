import BlueprintJet from '../components/BlueprintJet'
import { heroJet as jet } from '../data'

/** Hero aircraft: the F-22 on a turntable with drawing callouts. The only jet on the site. */
export function HeroJet() {
  return (
    <div className="relative h-full w-full">
      <BlueprintJet src={jet.src} label={`${jet.name} 3D wireframe blueprint`} className="h-full w-full" pitch={24} speed={0.16} zoom={0.82} grid={false} fade />
      <div className="pointer-events-none absolute left-0 top-10 font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
        <div className="text-white">{jet.code} · {jet.name}</div>
        <div className="mt-1">{jet.role}</div>
      </div>
      <div className="pointer-events-none absolute right-0 top-10 space-y-1 text-right font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
        {jet.specs.slice(1, 5).map(([k, v]) => (
          <div key={k}>
            {k} <span className="text-white">{v}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
