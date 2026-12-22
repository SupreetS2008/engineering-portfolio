// Hand-drawn blueprint line art for each project. Pure SVG, stroke = currentColor.
// Every schematic sits in a 240 × 160 drawing area with centerlines and a dimension.

const Dim = ({ x1, y1, x2, y2, label, off = 0 }) => {
  const horiz = y1 === y2
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  return (
    <g className="bp-dim">
      <line x1={x1} y1={y1} x2={x2} y2={y2} markerStart="url(#bp-arrow)" markerEnd="url(#bp-arrow)" />
      <text
        x={horiz ? mx : mx - 4 + off}
        y={horiz ? my - 4 + off : my}
        textAnchor="middle"
        transform={horiz ? undefined : `rotate(-90 ${mx - 4 + off} ${my})`}
      >
        {label}
      </text>
    </g>
  )
}

const Center = ({ d }) => <path className="bp-center" d={d} />

const shapes = {
  rocket: (
    <>
      <Center d="M120 8 V152" />
      <path d="M120 14 C130 28 134 40 134 52 V112 H106 V52 C106 40 110 28 120 14Z" />
      <path d="M106 96 L90 124 H106 M134 96 L150 124 H134" />
      <path d="M110 112 L106 126 H134 L130 112" />
      <path d="M112 126 L120 146 L128 126" className="bp-thin" />
      <circle cx="120" cy="64" r="7" />
      <path d="M106 80 H134 M106 84 H134" className="bp-thin" />
      <Dim x1={60} y1={14} x2={60} y2={126} label="L" />
      <text x="166" y="66" className="bp-note">PT-1…7</text>
      <path d="M134 64 H162" className="bp-thin" />
    </>
  ),
  drone: (
    <>
      <Center d="M20 80 H220 M120 10 V150" />
      <rect x="104" y="64" width="32" height="32" rx="4" />
      <path d="M104 64 L70 36 M136 64 L170 36 M104 96 L70 124 M136 96 L170 124" />
      {[
        [70, 36],
        [170, 36],
        [70, 124],
        [170, 124],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r="22" className="bp-thin" />
          <circle cx={x} cy={y} r="3" />
          <path d={`M${x - 20} ${y - 3} L${x + 20} ${y + 3}`} />
        </g>
      ))}
      <circle cx="120" cy="80" r="6" className="bp-thin" />
      <Dim x1={48} y1={152} x2={192} y2={152} label="MOTOR SPAN" />
    </>
  ),
  tiltwing: (
    <>
      <Center d="M120 10 V150 M20 76 H220" />
      <path d="M114 18 C120 10 126 18 126 26 V136 L120 146 L114 136 V26Z" />
      <path d="M30 70 H114 M126 70 H210 L206 84 H126 M114 84 H34 L30 70" />
      <path d="M94 132 L114 126 M146 132 L126 126" />
      <rect x="44" y="60" width="10" height="34" className="bp-thin" />
      <rect x="186" y="60" width="10" height="34" className="bp-thin" />
      <path d="M49 60 V48 M191 60 V48" />
      <path d="M38 46 H60 M180 46 H202" />
      <path d="M49 34 A30 30 0 0 1 79 64" className="bp-thin" strokeDasharray="3 3" />
      <text x="84" y="44" className="bp-note">0–90°</text>
      <Dim x1={30} y1={152} x2={210} y2={152} label="SPAN" />
    </>
  ),
  robot: (
    <>
      <Center d="M120 10 V150" />
      <rect x="76" y="54" width="88" height="56" rx="3" />
      <circle cx="92" cy="122" r="14" />
      <circle cx="148" cy="122" r="14" />
      <circle cx="92" cy="122" r="4" />
      <circle cx="148" cy="122" r="4" />
      <path d="M150 54 V32 L184 18 L196 30" />
      <path d="M196 30 L206 24 M196 30 L206 38" />
      <circle cx="150" cy="32" r="4" />
      <circle cx="184" cy="18" r="4" />
      <path d="M88 70 H124 M88 80 H112" className="bp-thin" />
      <text x="30" y="86" className="bp-note">DRIVE 4×</text>
      <Dim x1={76} y1={150} x2={164} y2={150} label="WHEELBASE" />
    </>
  ),
  gps: (
    <>
      <rect x="86" y="14" width="68" height="132" rx="12" />
      <rect x="92" y="28" width="56" height="100" rx="2" className="bp-thin" />
      <path d="M92 60 Q110 50 120 64 T148 58 M92 92 Q118 84 128 100 T148 104" className="bp-thin" />
      <circle cx="120" cy="78" r="5" />
      <circle cx="120" cy="78" r="14" className="bp-thin" strokeDasharray="2 3" />
      <circle cx="120" cy="78" r="26" className="bp-thin" strokeDasharray="2 4" />
      <path d="M110 138 H130" />
      <text x="164" y="40" className="bp-note">LAT 30.6°N</text>
      <text x="164" y="54" className="bp-note">LON 96.3°W</text>
      <Dim x1={60} y1={14} x2={60} y2={146} label="H" />
    </>
  ),
  spade: (
    <>
      <Center d="M120 10 V150 M30 80 H210" />
      <path d="M120 22 C104 44 80 58 80 82 C80 96 92 104 104 104 C110 104 115 101 117 96 L112 124 H128 L123 96 C125 101 130 104 136 104 C148 104 160 96 160 82 C160 58 136 44 120 22Z" />
      <circle cx="120" cy="80" r="58" className="bp-thin" strokeDasharray="3 4" />
      <text x="186" y="34" className="bp-note">R58</text>
    </>
  ),
  hand: (
    <>
      <path d="M96 140 V96 L84 72 C80 64 90 58 95 66 L104 82 V36 C104 28 116 28 116 36 V76 V28 C116 20 128 20 128 28 V76 V34 C128 26 140 26 140 34 V80 V46 C140 38 152 38 152 46 V104 C152 124 140 140 124 140Z" />
      {[
        [110, 36],
        [122, 28],
        [134, 34],
        [146, 46],
        [90, 68],
        [110, 76],
        [122, 76],
        [134, 80],
        [120, 112],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" className="bp-fill" />
      ))}
      <path d="M90 68 L110 76 L122 76 L134 80 M110 36 L110 76 M122 28 L122 76 M134 34 L134 80 M146 46 L146 82 M110 76 L120 112 L146 82" className="bp-thin" />
      <rect x="64" y="14" width="112" height="136" className="bp-thin" strokeDasharray="4 4" />
      <text x="180" y="22" className="bp-note">TRACK</text>
    </>
  ),
  alarm: (
    <>
      <circle cx="120" cy="84" r="50" />
      <circle cx="120" cy="84" r="42" className="bp-thin" />
      <path d="M120 84 V54 M120 84 L142 96" />
      <path d="M80 42 A20 20 0 0 1 104 30 M160 42 A20 20 0 0 0 136 30" />
      <path d="M88 128 L78 144 M152 128 L162 144" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return (
          <line
            key={i}
            x1={120 + Math.cos(a) * 38}
            y1={84 + Math.sin(a) * 38}
            x2={120 + Math.cos(a) * 42}
            y2={84 + Math.sin(a) * 42}
          />
        )
      })}
      <text x="180" y="30" className="bp-note">07:00</text>
    </>
  ),
  camera: (
    <>
      <Center d="M20 92 H220" />
      <path d="M52 62 H86 L96 48 H144 L154 62 H188 Q196 62 196 70 V128 Q196 136 188 136 H52 Q44 136 44 128 V70 Q44 62 52 62Z" />
      <circle cx="120" cy="96" r="30" />
      <circle cx="120" cy="96" r="20" className="bp-thin" />
      <circle cx="120" cy="96" r="8" className="bp-thin" />
      <path d="M58 70 H78" className="bp-thin" />
      <circle cx="176" cy="74" r="4" className="bp-thin" />
      <path d="M150 96 L206 60" className="bp-thin" strokeDasharray="3 3" />
      <text x="208" y="56" className="bp-note">LENS</text>
      <Dim x1={44} y1={150} x2={196} y2={150} label="BODY" />
    </>
  ),
}

export default function Schematic({ kind, className = '' }) {
  return (
    <svg viewBox="0 0 240 160" className={`bp-svg ${className}`} aria-hidden="true">
      <defs>
        <marker id="bp-arrow" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L8 4 L0 8" fill="none" stroke="currentColor" strokeWidth="1" />
        </marker>
      </defs>
      {shapes[kind] ?? shapes.wing}
    </svg>
  )
}
