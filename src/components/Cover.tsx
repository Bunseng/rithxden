import { useState } from 'react'
import { Butterflies, type ButterflySpec } from './Butterfly'
import { useMusic } from '../motion/useMusic'
import { couple, words } from '../data/wedding'
import { guestFromUrl } from '../lib/guest'
import olive from '../assets/site/olive.webp'
import pka from '../assets/site/pka.svg'
import andSvg from '../assets/site/and.svg'
import tfCream from '../assets/site/tf_cream.svg'

const BUTTERFLIES: ButterflySpec[] = [
  { dx: 80, dy: -60, left: '14%', top: '34%', w: 36, h: 32, a: '#fdffca', b: '#ffd70f', stroke: '#3b4708' },
  { dx: -70, dy: 50, left: '78%', top: '24%', w: 30, h: 26, a: '#ffd70f', b: '#fdffca', stroke: '#3b4708' },
  { dx: -60, dy: -50, left: '70%', top: '74%', w: 26, h: 23, a: '#fdffca', b: '#f4d35e', stroke: '#3b4708' },
  { dx: 60, dy: -40, left: '20%', top: '80%', w: 22, h: 19, a: '#f4d35e', b: '#fdffca', stroke: '#3b4708' },
]

/** Resolved once: the link a guest opens does not change under them. */
const guest = guestFromUrl()

export function Cover({ onOpen }: { onOpen: () => void }) {
  const [leaving, setLeaving] = useState(false)
  const music = useMusic()

  const open = () => {
    if (leaving) return
    // Synchronously, inside the tap: a YouTube player started any later than
    // this is treated as programmatic and blocked by the autoplay policy.
    music.play()
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      onOpen()
      return
    }
    setLeaving(true)
    // the original fades the whole cover out over 600ms, then swaps
    setTimeout(onOpen, 600)
  }

  return (
    <main
      id="cover"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        // The garland is deliberately wider than a phone (max(100%, 560px));
        // without the x clip the cover itself scrolls sideways.
        overflowX: 'hidden',
        overflowY: 'auto',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        // less below than above, so the block sits a touch higher than
        // centre and clears the garland
        padding: '92px 20px 132px',
        lineHeight: 1.5,
        background: '#5f720c',
        opacity: leaving ? 0 : 1,
        transition: leaving ? 'opacity 600ms ease-in' : undefined,
      }}
    >
      <img
        src={olive}
        alt=""
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <img
        data-sway=""
        data-base="translateX(-50%)"
        src={pka}
        alt=""
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'max(100%, 560px)',
          maxWidth: 1021,
          height: 'auto',
        }}
      />
      <Butterflies specs={BUTTERFLIES} />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          width: '100%',
          maxWidth: 560,
        }}
      >
        <h1
          data-reveal="up"
          style={{ margin: 0, fontSize: 'clamp(32px, 9vw, 50px)', fontWeight: 500, lineHeight: 1.2, color: '#f6c400' }}
        >
          {words.title}
        </h1>

        <p
          data-reveal="up"
          data-delay="250"
          style={{ margin: '40px 0 0', fontSize: 'clamp(34px, 9vw, 48px)', fontWeight: 500, lineHeight: 1.6, color: '#fdffca' }}
        >
          {couple.groom.name}
        </p>

        <img
          data-reveal="fade"
          data-delay="450"
          src={andSvg}
          alt="និង"
          style={{ width: 166, height: 'auto', margin: '-2px 0' }}
        />

        <p
          data-reveal="up"
          data-delay="600"
          style={{ margin: 0, fontSize: 'clamp(34px, 9vw, 48px)', fontWeight: 500, lineHeight: 1.6, color: '#fdffca' }}
        >
          {couple.bride.name}
        </p>

        <p
          data-reveal="up"
          data-delay="800"
          style={{ margin: '42px 0 0', fontSize: 'clamp(28px, 7.4vw, 39px)', fontWeight: 500, lineHeight: 1.6, color: '#f6c400' }}
        >
          {words.invite}
        </p>
        <p
          data-reveal="up"
          data-delay="900"
          style={{ margin: '-4px 0 0', fontSize: 'clamp(24px, 6vw, 32px)', fontWeight: 500, lineHeight: 1.6, color: '#f6c400' }}
        >
          {words.inviteGuests}
        </p>

        {/* the guest's own name, where the printed card leaves a box for
            it. Omitted entirely when the link carries no ?to= id. */}
        {guest && (
          <div
            data-reveal="up"
            data-delay="1000"
            style={{
              marginTop: 26,
              padding: '9px 26px',
              border: '1px solid rgba(246, 196, 0, 0.55)',
              borderRadius: 3,
              maxWidth: '100%',
            }}
          >
            <p style={{ margin: 0, fontSize: 'clamp(13px, 3.4vw, 15px)', lineHeight: 1.6, color: '#fdffca', opacity: 0.75 }}>
              ជូនចំពោះ
            </p>
            <p
              style={{
                margin: 0,
                fontSize: 'clamp(20px, 5.6vw, 27px)',
                fontWeight: 700,
                lineHeight: 1.55,
                color: '#f6c400',
              }}
            >
              {[guest.title, guest.name].filter(Boolean).join(' ')}
            </p>
          </div>
        )}

        <button
          type="button"
          id="btn-open"
          data-reveal="zoom"
          data-delay="1200"
          onClick={open}
          style={{
            border: 'none',
            background: 'transparent',
            padding: 0,
            cursor: 'pointer',
            font: 'inherit',
            position: 'relative',
            marginTop: 54,
            width: 292,
            height: 47,
            maxWidth: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src={tfCream}
            alt=""
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          />
          <span
            data-glow=""
            style={{
              position: 'relative',
              width: 223,
              height: 45,
              maxWidth: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 4,
              background: '#fdffca',
              fontSize: 26,
              fontWeight: 500,
              color: '#576b06',
            }}
          >
            {words.openButton}
          </span>
        </button>
      </div>
    </main>
  )
}
