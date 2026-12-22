import { useState } from 'react'
import Preloader from './components/Preloader'
import SmoothScroll from './components/SmoothScroll'
import Crosshair from './components/rb/Crosshair'
import Noise from './components/rb/Noise'
import About from './sections/About'
import { Footer, Nav, useMediaQuery } from './sections/Chrome'
import Hero from './sections/Hero'
import Projects from './sections/Projects'
import { Contact, Experience, PrintResume, Skills } from './sections/Rest'

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const fine = useMediaQuery('(pointer: fine)')

  return (
    <SmoothScroll paused={!loaded}>
      <div className="screen-only">
        {/* fixed blueprint grid behind everything */}
        <div aria-hidden className="bp-grid pointer-events-none fixed inset-0 z-0 opacity-60" />
        {/* React Bits · Noise (film grain) */}
        <Noise fixed opacity={0.045} blendMode="overlay" fps={18} zIndex={60} />
        {/* React Bits · Crosshair cursor with live coordinates */}
        {fine && loaded && (
          <Crosshair color="#ffffff" opacity={0.4} thickness={1} fade={0.75} smoothing={0.3} showCoordinates targetEffect="lock" blendMode="difference" />
        )}

        {!loaded && <Preloader onDone={() => setLoaded(true)} />}

        <div className="relative z-10 min-h-screen">
          <a href="#about" className="label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-16 focus:z-[90] focus:bg-white focus:p-3 focus:text-black">
            Skip to content
          </a>
          <Nav />
          <main>
            <Hero ready={loaded} />
            <About />
            <Projects />
            <Experience />
            <Skills />
            <Contact />
          </main>
          <Footer />
        </div>
      </div>
      <PrintResume />
    </SmoothScroll>
  )
}
