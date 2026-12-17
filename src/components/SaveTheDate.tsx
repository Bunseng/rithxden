import { useEffect, useState } from 'react'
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

      <MusicPlayer />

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
