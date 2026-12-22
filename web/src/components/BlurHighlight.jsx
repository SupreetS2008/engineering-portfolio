// A paragraph that blurs in word by word when it scrolls into view, then sweeps a
// highlight bar behind its key phrases. Mark a phrase in the text as ==like this==.
// Written for this site in the spirit of React Bits Pro "Blur Highlight" (no Pro license installed).
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef } from 'react'

const MARK = /==(.+?)==/g

/** The text without highlight markers, for places that show it plainly. */
export const plain = (text = '') => text.replace(MARK, '$1')

function parse(text) {
  const parts = []
  let last = 0
  for (const m of text.matchAll(MARK)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), hl: false })
    parts.push({ text: m[1], hl: true })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), hl: false })
  return parts
}

export default function BlurHighlight({
  text = '',
  as: Tag = 'p',
  className = '',
  stagger = 0.022,
  blur = 10,
  delay = 0,
  barColor = '#ffffff',
  inkColor = '#000000',
  once = true,
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once, margin: '0px 0px -12% 0px' })
  const reduced = useReducedMotion()
  const parts = parse(text)

  let w = 0 // running word index, for the stagger
  const total = text.replace(MARK, '$1').split(/\s+/).filter(Boolean).length
  const doneAt = delay + total * stagger + 0.35

  const word = (token, key) => {
    const i = w++
    return (
      <motion.span
        key={key}
        className="inline-block whitespace-pre"
        initial={reduced ? false : { opacity: 0, filter: `blur(${blur}px)`, y: '0.25em' }}
        animate={inView ? { opacity: 1, filter: 'blur(0px)', y: 0 } : undefined}
        transition={{ duration: 0.55, delay: delay + i * stagger, ease: [0.22, 1, 0.36, 1] }}
      >
        {token}
      </motion.span>
    )
  }

  // Split into words but keep the spaces, so wrapping and spacing stay natural.
  const words = (s, prefix) =>
    s.split(/(\s+)/).map((tok, j) => (/^\s+$/.test(tok) || tok === '' ? tok : word(tok, `${prefix}-${j}`)))

  let h = 0
  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{plain(text)}</span>
      <span aria-hidden="true">
        {parts.map((part, k) => {
          if (!part.hl) return <span key={k}>{words(part.text, k)}</span>
          const order = h++
          return (
            <motion.span
              key={k}
              className="inline px-[0.12em] -mx-[0.12em]"
              style={{
                backgroundImage: `linear-gradient(${barColor}, ${barColor})`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: '0 55%',
                WebkitBoxDecorationBreak: 'clone',
                boxDecorationBreak: 'clone',
              }}
              initial={reduced ? { backgroundSize: '100% 88%', color: inkColor } : { backgroundSize: '0% 88%' }}
              animate={inView ? { backgroundSize: '100% 88%', color: inkColor } : undefined}
              transition={{
                backgroundSize: { duration: 0.7, delay: doneAt + order * 0.22, ease: [0.76, 0, 0.24, 1] },
                color: { duration: 0.2, delay: doneAt + order * 0.22 + 0.3 },
              }}
            >
              {words(part.text, `h${k}`)}
            </motion.span>
          )
        })}
      </span>
    </Tag>
  )
}
