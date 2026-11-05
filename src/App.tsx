import { useEffect, useState } from 'react'
import { Envelope } from './components/Envelope'
import { Cover } from './components/Cover'
import { TopBar } from './components/TopBar'
import { AppStateProvider } from './hooks/AppStateProvider'
import { useApp, useDeviceTier, useReducedMotion } from './hooks/useAppState'
import { site } from './data/wedding'
import './styles/global.css'
import './styles/paper.css'

function Shell() {
  const { opened, lang } = useApp()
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
    let lenis: { raf: (t: number) => void; destroy: () => void } | null = null
    let cancelled = false

    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return
      lenis = new Lenis({ duration: 1.1, smoothWheel: true })
      const tick = (time: number) => {
        lenis?.raf(time)
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      lenis?.destroy()
    }
  }, [revealed, tier, reduced])

  return (
    <div data-lang={lang}>
      {revealed && <TopBar />}

      {!revealed && <Envelope onOpened={() => setRevealed(true)} />}

      {revealed && (
        <main>
          <Cover />
          {/* Sections 3–12 land here next. */}
        </main>
      )}

      {revealed && (
        <footer className="credit">
          <span>{site.credit}</span>
        </footer>
      )}

      {/* `opened` drives the audio; referenced so the dependency is explicit. */}
      <span hidden data-opened={opened} />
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
