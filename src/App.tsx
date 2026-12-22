import { useEffect, useRef, useState } from 'react'
import { Cover } from './components/Cover'
import { InvitationCard } from './components/InvitationCard'
import { SaveTheDate } from './components/SaveTheDate'
import { Gallery } from './components/Gallery'
import { ColoursVenue } from './components/ColoursVenue'
import { Programme } from './components/Programme'
import { ThankYou } from './components/ThankYou'
import { GiftQr } from './components/GiftQr'
import { OgCard } from './components/OgCard'
import { useMotion } from './motion/useMotion'
import { MusicProvider } from './motion/MusicProvider'
import olive from './assets/site/olive.webp'
import './styles/global.css'

/** /?og=1 renders only the link-preview card, for scripts/build-og.mjs. */
const isOgCard = typeof location !== 'undefined' && new URLSearchParams(location.search).has('og')

/** How long the iris takes to sweep the screen. Must match --open-ms in
    global.css, which drives the animations themselves. */
const OPEN_MS = 1400

type Phase = 'cover' | 'opening' | 'open'

function Shell() {
  const [phase, setPhase] = useState<Phase>('cover')
  const timer = useRef(0)

  // Re-run the whole motion pass once the invitation mounts: an
  // IntersectionObserver never fires for elements created after it.
  useMotion([phase !== 'cover'])

  useEffect(() => () => clearTimeout(timer.current), [])

  // The cover stays mounted underneath while the iris opens, so the two
  // are seen together for the length of the sweep; it leaves at the end.
  const start = () => {
    if (phase !== 'cover') return
    window.scrollTo(0, 0)
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPhase('open')
      return
    }
    setPhase('opening')
    timer.current = window.setTimeout(() => setPhase('open'), OPEN_MS)
  }

  if (isOgCard) return <OgCard />

  const opening = phase === 'opening'

  return (
    <>
      {phase !== 'open' && <Cover onOpen={start} leaving={opening} />}
      {phase !== 'cover' && <Invite opening={opening} />}
      {opening && <div className="iris-ring" aria-hidden="true" />}
    </>
  )
}

function Invite({ opening }: { opening: boolean }) {
  return (
    <div id="invite" className={opening ? 'is-opening' : undefined}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          overflow: 'hidden',
          background: '#5f720c',
          lineHeight: 1.6,
        }}
      >
        <img
          src={olive}
          alt=""
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 495,
            margin: '0 auto',
            paddingTop: 38,
            textAlign: 'center',
          }}
        >
          <InvitationCard />
          <SaveTheDate />
          <Gallery />
          <ColoursVenue />
          <Programme />
          <ThankYou />
          <GiftQr />
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <MusicProvider>
      <Shell />
    </MusicProvider>
  )
}
