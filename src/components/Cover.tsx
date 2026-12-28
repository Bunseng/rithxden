import { useEffect, useState } from 'react'
import { Butterflies, type ButterflySpec } from './Butterfly'
import { useMusic } from '../motion/useMusic'
import { couple, words } from '../data/wedding'
import { bundledGuest, liveGuest, mayBeNew } from '../lib/guest'
import olive from '../assets/site/olive.webp'
import pka from '../assets/site/pka.svg'
import andSvg from '../assets/site/and.svg'

const BUTTERFLIES: ButterflySpec[] = [
  { dx: 80, dy: -60, left: '14%', top: '34%', w: 36, h: 32, a: '#fdffca', b: '#ffd70f', stroke: '#3b4708' },
  { dx: -70, dy: 50, left: '78%', top: '24%', w: 30, h: 26, a: '#ffd70f', b: '#fdffca', stroke: '#3b4708' },
  { dx: -60, dy: -50, left: '70%', top: '74%', w: 26, h: 23, a: '#fdffca', b: '#f4d35e', stroke: '#3b4708' },
  { dx: 60, dy: -40, left: '20%', top: '80%', w: 22, h: 19, a: '#f4d35e', b: '#fdffca', stroke: '#3b4708' },
]

/** `leaving` is owned by App: the cover zooms past the viewer while the
    invitation irises open underneath it, so the two must be timed together. */
export function Cover({ onOpen, leaving }: { onOpen: () => void; leaving: boolean }) {
  const music = useMusic()

  // The bundled name straight away, then whatever the sheet says now. A
  // guest too new to be bundled gets an empty place kept for them, so their
  // name arriving does not push the button down.
  const [guest, setGuest] = useState(bundledGuest)
  const [waiting, setWaiting] = useState(mayBeNew)
  useEffect(() => {
    let gone = false
    liveGuest.then((g) => {
      if (gone) return
      if (g) setGuest(g)
      setWaiting(false)
    })
    return () => {
      gone = true
    }
  }, [])

  const open = () => {
    if (leaving) return
    // Synchronously, inside the tap: audio started any later than this is
    // treated as programmatic and blocked by the autoplay policy.
    music.play()
    onOpen()
  }

  return (
    <main
      id="cover"
      className={leaving ? 'is-leaving' : undefined}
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
        justifyContent: 'center',
        boxSizing: 'border-box',
        // less below than above, so the block sits a touch higher than
        // centre and clears the garland
        padding: 'clamp(54px, 11svh, 92px) 20px clamp(66px, 16svh, 132px)',
        lineHeight: 1.5,
        background: '#5f720c',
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
          // not alignItems:center on the parent — see above
          margin: 'auto 0',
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
          style={{ margin: 'clamp(16px, 4svh, 40px) 0 0', fontSize: 'clamp(30px, 8.4vw, 48px)', fontWeight: 500, lineHeight: 1.6, color: '#fdffca' }}
        >
          {couple.groom.name}
        </p>

        <img
          data-reveal="fade"
          data-delay="450"
          src={andSvg}
          alt="និង"
          style={{ width: 'clamp(126px, 42vw, 166px)', height: 'auto', margin: '-2px 0' }}
        />

        <p
          data-reveal="up"
          data-delay="600"
          style={{ margin: 0, fontSize: 'clamp(30px, 8.4vw, 48px)', fontWeight: 500, lineHeight: 1.6, color: '#fdffca' }}
        >
          {couple.bride.name}
        </p>

        <p
          data-reveal="up"
          data-delay="800"
          style={{ margin: 'clamp(18px, 4.6svh, 42px) 0 0', fontSize: 'clamp(25px, 7vw, 39px)', fontWeight: 500, lineHeight: 1.6, color: '#f6c400' }}
        >
          {words.invite}
        </p>
        <p
          data-reveal="up"
          data-delay="900"
          style={{ margin: '-4px 0 0', fontSize: 'clamp(21px, 5.6vw, 32px)', fontWeight: 500, lineHeight: 1.6, color: '#f6c400' }}
        >
          {words.inviteGuests}
        </p>

        {/* The guest's own name, where the printed card leaves a box for
            it to be written in. A double gold rule reads as a nameplate
            rather than another button — the open button directly below
            already owns the cream pill shape. Omitted entirely when the
            link carries no ?to= id. */}
        {(guest || waiting) && (
          <div data-reveal="up" data-delay="1000" style={{ marginTop: 'clamp(14px, 3.4svh, 30px)', maxWidth: '100%' }}>
            <div
              style={{
                opacity: guest ? 1 : 0,
                transition: 'opacity 700ms ease',
                padding: 4,
                border: '1px solid rgba(246, 196, 0, 0.45)',
                borderRadius: 6,
              }}
            >
              <p
                style={{
                  margin: 0,
                  padding: '11px clamp(22px, 7vw, 40px)',
                  border: '1px solid rgba(246, 196, 0, 0.3)',
                  borderRadius: 3,
                  background: 'rgba(20, 26, 6, 0.2)',
                  fontSize: 'clamp(18px, 5vw, 25px)',
                  fontWeight: 700,
                  // Real names run to "លោក អគ្គនាយក ពៅ បញ្ញា ព្រមទាំងភរិយា" —
                  // 35 characters. A nowrap plate ellipsised those away, so
                  // it wraps instead, and the extra line-height keeps the
                  // Khmer vowel signs clear of the rule.
                  lineHeight: 1.75,
                  color: '#fdffca',
                  overflowWrap: 'break-word',
                }}
              >
                {guest ? [guest.title, guest.name].filter(Boolean).join(' ') : '\u00a0'}
              </p>
            </div>
          </div>
        )}

        {/* The frame artwork is a thin banner — 471x78, a 6:1 ratio — so
            forcing 26px Khmer into it squashed the end caps and left the
            inner pill touching the rails. A cream pill inside a gold ring
            echoes the nameplate above and scales at any width. */}
        <button
          type="button"
          id="btn-open"
          data-reveal="up"
          data-delay="1200"
          onClick={open}
          style={{
            marginTop: 'clamp(16px, 4svh, 40px)',
            maxWidth: '100%',
            padding: 4,
            border: '1px solid rgba(246, 196, 0, 0.45)',
            borderRadius: 999,
            background: 'transparent',
            cursor: 'pointer',
            font: 'inherit',
          }}
        >
          <span
            data-glow=""
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 48,
              padding: '10px clamp(26px, 8vw, 42px)',
              borderRadius: 999,
              background: '#fdffca',
              fontSize: 'clamp(19px, 5.2vw, 24px)',
              fontWeight: 600,
              lineHeight: 1.7,
              color: '#4a5c05',
              whiteSpace: 'nowrap',
            }}
          >
            {words.openButton}
          </span>
        </button>
      </div>
    </main>
  )
}
