import { useEffect, useState } from 'react'
import { Sparkles, type SparkSpec } from './Sparkle'
import { Butterflies, type ButterflySpec } from './Butterfly'
import { Lines } from './bits'
import { MusicPlayer } from './MusicPlayer'
import { countdownTarget, words } from '../data/wedding'
import logoDr from '../assets/site/logo_dr.png'
import saveTheDate from '../assets/site/save-the-date.svg'
import dateSvg from '../assets/site/date.svg'
import motif from '../assets/site/motif.svg'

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

/** The gold glints that catch the eye as this section scrolls past. */
const SPARKS: SparkSpec[] = [
  { left: '11%', top: '17%', size: 27, delay: 500 },
  { left: '85%', top: '12%', size: 19, delay: 2200, dur: 5200 },
  { left: '6%', top: '58%', size: 23, delay: 3000 },
  { left: '86%', top: '63%', size: 28, delay: 1300, dur: 4800 },
  { left: '26%', top: '90%', size: 17, delay: 2700, dur: 3600 },
  { left: '74%', top: '85%', size: 23, delay: 400, dur: 5400 },
]

export function SaveTheDate() {
  const [left, setLeft] = useState(remaining)

  useEffect(() => {
    const id = setInterval(() => setLeft(remaining()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <section
      style={{
        position: 'relative',
        minHeight: 767,
        boxSizing: 'border-box',
        padding: '54px 16px 74px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: '#fdffca',
      }}
    >
      <Butterflies specs={BUTTERFLIES} />
      <Sparkles specs={SPARKS} tone="light" />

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

      <MusicPlayer />

      <p data-reveal="up" style={{ margin: '34px 0 0', fontSize: 20, fontWeight: 500 }}>
        {words.countdownHeading}
      </p>
      <div
        data-reveal="up"
        style={{ display: 'flex', justifyContent: 'center', gap: 'clamp(10px, 4vw, 22px)', marginTop: 10 }}
      >
        {[
          { v: left.d, label: 'ថ្ងៃ' },
          { v: left.h, label: 'ម៉ោង' },
          { v: left.m, label: 'នាទី' },
          { v: left.s, label: 'វិនាទី' },
        ].map(({ v, label }) => (
          <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 58 }}>
            <span style={{ fontSize: 15, lineHeight: 1.7, color: '#fdffca', opacity: 0.8 }}>{label}</span>
            <span
              style={{
                fontFamily: "'Inria Serif', serif",
                fontWeight: 700,
                fontSize: 42,
                lineHeight: 1.15,
                color: '#f6c400',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {v}
            </span>
          </div>
        ))}
      </div>

    </section>
  )
}
