import { useEffect, useRef, useState } from 'react'
import { Butterflies, type ButterflySpec } from './Butterfly'
import { Lines } from './bits'
import { countdownTarget, tracks, words } from '../data/wedding'
import logoDr from '../assets/site/logo_dr.png'
import saveTheDate from '../assets/site/save-the-date.svg'
import dateSvg from '../assets/site/date.svg'
import motif from '../assets/site/motif.svg'
import tfCream from '../assets/site/tf_cream.svg'

const BUTTERFLIES: ButterflySpec[] = [
  { dx: 70, dy: -50, left: '9%', top: '60px', w: 34, h: 30, a: '#fdffca', b: '#ffd70f', stroke: '#3b4708' },
  { dx: -60, dy: 40, left: '80%', top: '300px', w: 28, h: 25, a: '#ffd70f', b: '#fdffca', stroke: '#3b4708' },
  { dx: 50, dy: -30, left: '12%', top: '560px', w: 24, h: 21, a: '#fdffca', b: '#f4d35e', stroke: '#3b4708' },
]

const TARGET = new Date(countdownTarget).getTime()
const p2 = (n: number) => String(n).padStart(2, '0')

function remaining() {
  const d = Math.max(0, TARGET - Date.now())
  return {
    d: p2(Math.floor(d / 86_400_000)),
    h: p2(Math.floor(d / 3_600_000) % 24),
    m: p2(Math.floor(d / 60_000) % 60),
    s: p2(Math.floor(d / 1000) % 60),
  }
}

/** `autoplay` fires once, from inside the tap that opened the cover. */
export function SaveTheDate({ autoplay }: { autoplay: boolean }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [cur, setCur] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState('0:00 / --:--')
  const [left, setLeft] = useState(remaining)

  useEffect(() => {
    const id = setInterval(() => setLeft(remaining()), 1000)
    return () => clearInterval(id)
  }, [])

  // Autoplay only ever works inside the gesture that opened the cover; if the
  // browser refuses, or the mp3 is missing, the button still works.
  useEffect(() => {
    if (!autoplay || !audio.current) return
    audio.current.play().catch(() => setPlaying(false))
  }, [autoplay])

  const fmt = (s: number) => `${Math.floor((s || 0) / 60)}:${p2(Math.floor(s || 0) % 60)}`
  const showTime = () => {
    const a = audio.current
    if (!a) return
    setTime(`${fmt(a.currentTime)} / ${a.duration ? fmt(a.duration) : '--:--'}`)
  }

  const toggle = () => {
    const a = audio.current
    if (!a) return
    if (a.paused) a.play().catch(() => setPlaying(false))
    else a.pause()
  }

  const next = () => {
    const a = audio.current
    const was = a ? !a.paused : false
    const i = (cur + 1) % tracks.length
    setCur(i)
    setTime('0:00 / --:--')
    // the src swap lands after this render; resume once it has
    if (was) queueMicrotask(() => audio.current?.play().catch(() => setPlaying(false)))
  }

  return (
    <section
      style={{
        position: 'relative',
        minHeight: 767,
        boxSizing: 'border-box',
        padding: '20px 16px 30px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: '#fdffca',
      }}
    >
      <Butterflies specs={BUTTERFLIES} />

      <img
        data-reveal="zoom"
        data-float=""
        src={logoDr}
        alt="ឡូហ្គោ DR"
        style={{ width: 128, height: 128, objectFit: 'contain' }}
      />
      <img data-reveal="up" src={saveTheDate} alt="SAVE THE DATE" style={{ width: 171, height: 'auto', marginTop: 26 }} />
      <img
        data-reveal="up"
        data-delay="150"
        src={dateSvg}
        alt="21 JAN 2027"
        style={{ width: 233, height: 'auto', marginTop: 14 }}
      />

      <p
        data-reveal="up"
        style={{ margin: '32px 0 0', fontFamily: "'Inria Serif', serif", fontSize: 20, letterSpacing: 1 }}
      >
        {words.english.dear}
      </p>
      <p
        data-reveal="up"
        style={{ margin: '8px 0 0', fontFamily: "'Julius Sans One', sans-serif", fontSize: 14, lineHeight: '20px' }}
      >
        <Lines lines={words.english.body} />
      </p>
      <p data-reveal="up" style={{ margin: '22px 0 0', fontFamily: "'Grape Nuts', cursive", fontSize: 23, lineHeight: 1.3 }}>
        {words.english.signature}
      </p>

      <img data-reveal="fade" src={motif} alt="" aria-hidden="true" style={{ width: '88%', height: 'auto', marginTop: 22 }} />

      <p data-reveal="up" style={{ margin: '16px 0 0', fontSize: 18, fontWeight: 700 }}>
        {tracks[cur].title}
      </p>

      <div
        data-reveal="zoom"
        style={{
          position: 'relative',
          width: 236,
          height: 38,
          maxWidth: '100%',
          marginTop: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img src={tfCream} alt="" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
        <div
          style={{
            position: 'relative',
            width: 160,
            height: 32,
            borderRadius: 3,
            background: '#fdffca',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            color: '#333333',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 12,
            fontWeight: 500,
          }}
        >
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'ផ្អាកបទចម្រៀង' : 'ចាក់បទចម្រៀង'}
            style={{
              width: 24,
              height: 24,
              padding: 0,
              border: 'none',
              background: 'transparent',
              color: '#333333',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {playing ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <rect x="2" y="1" width="3" height="10" fill="currentColor" />
                <rect x="7" y="1" width="3" height="10" fill="currentColor" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 1l9 5l-9 5z" fill="currentColor" />
              </svg>
            )}
          </button>

          <span>{time}</span>

          <button
            type="button"
            onClick={next}
            aria-label="បទបន្ទាប់"
            style={{
              width: 24,
              height: 24,
              padding: 0,
              border: 'none',
              background: 'transparent',
              color: '#333333',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M1 1.5l7 4.5-7 4.5z" fill="currentColor" />
              <rect x="9" y="1.5" width="2" height="9" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>

      <audio
        ref={audio}
        src={tracks[cur].src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={showTime}
        onLoadedMetadata={showTime}
        onEnded={next}
        onError={() => setPlaying(false)}
      />

      <p data-reveal="up" style={{ margin: '22px 0 0', fontSize: 20, fontWeight: 500 }}>
        {words.countdownHeading}
      </p>
      <p
        data-reveal="up"
        style={{ margin: '2px 0 0', fontFamily: "'Jersey 20', sans-serif", fontSize: 40, lineHeight: 1.2, color: '#fcffab' }}
      >
        {[left.d, left.h, left.m, left.s].map((v, i) => (
          <span key={i}>
            {i > 0 && <span style={{ color: '#526600' }}> : </span>}
            {v}
          </span>
        ))}
      </p>
    </section>
  )
}
