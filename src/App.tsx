import { useState } from 'react'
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

function Shell() {
  const [opened, setOpened] = useState(false)

  // Re-run the whole motion pass once the invitation mounts: an
  // IntersectionObserver never fires for elements created after it.
  useMotion([opened])

  if (isOgCard) return <OgCard />

  if (!opened) {
    return (
      <Cover
        onOpen={() => {
          setOpened(true)
          window.scrollTo(0, 0)
        }}
      />
    )
  }

  return (
    <div id="invite">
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
