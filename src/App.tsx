import { useEffect, useState } from 'react'
import { Envelope } from './components/Envelope'
import { Cover } from './components/Cover'
import { Formal } from './components/Formal'
import { Couple } from './components/Couple'
import { Countdown } from './components/Countdown'
import { Programme } from './components/Programme'
import { Story } from './components/Story'
import { Candlelight } from './components/Candlelight'
import { Gallery } from './components/Gallery'
import { Venue } from './components/Venue'
import { Gift } from './components/Gift'
import { Thanks } from './components/Thanks'
import { TopBar } from './components/TopBar'
import { ClipDefs } from './components/ClipDefs'
import { AppStateProvider } from './hooks/AppStateProvider'
import { useApp, useDeviceTier, useReducedMotion } from './hooks/useAppState'
import { ScrollTrigger } from './hooks/useReveal'
import { site } from './data/wedding'
import './styles/global.css'
import './styles/paper.css'
import './styles/sections.css'

function Shell() {
  const { lang } = useApp()
  const tier = useDeviceTier()
  const reduced = useReducedMotion()
  const [revealed, setRevealed] = useState(false)

  // Lock the page while the envelope is on screen — there is nothing below
  // it yet, and a stray scroll during the opening looks broken.
  useEffect(() => {
    document.body.style.overflow = revealed ? '' : 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [revealed])

  // Lenis gives desktop the silky scroll; phones keep native inertia.
  useEffect(() => {
    if (!revealed || tier !== 'full' || reduced) return
    let raf = 0
    let lenis: import('lenis').default | null = null
    let cancelled = false

    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return
      const l = new Lenis({ duration: 1.1, smoothWheel: true })
      lenis = l
      // ScrollTrigger has to be told about Lenis's scroll, or every pinned
      // section measures against a position that is no longer current.
      l.on('scroll', ScrollTrigger.update)
      const tick = (time: number) => {
        l.raf(time)
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      ScrollTrigger.refresh()
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      lenis?.destroy()
    }
  }, [revealed, tier, reduced])

  // Layout settles after the fonts land; stale trigger positions would leave
  // the pinned story section measuring the wrong height.
  useEffect(() => {
    if (!revealed) return
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [revealed])

  return (
    <div data-lang={lang}>
      <ClipDefs />

      {revealed && <TopBar />}

      {!revealed && <Envelope onOpened={() => setRevealed(true)} />}

      {revealed && (
        <main>
          <Cover />
          <Formal />
          <Couple />
          <Countdown />
          <Programme />
          <Story />
          <Candlelight />
          <Gallery />
          <Venue />
          <Gift />
          <Thanks />
        </main>
      )}

      {revealed && (
        <footer className="credit">
          <span>{site.credit}</span>
        </footer>
      )}
    </div>
  )
}

export default function App() {
  return (
    <AppStateProvider>
      <Shell />
    </AppStateProvider>
  )
}
