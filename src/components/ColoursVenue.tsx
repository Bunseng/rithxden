import { MapButton, TitleBanner } from './bits'
import { Sparkles, type SparkSpec } from './Sparkle'
import { calendar, colours, venue, words } from '../data/wedding'
import fabricChocolate from '../assets/site/fabric_chocolate.webp'
import fabricCamel from '../assets/site/fabric_camel.webp'
import fabricCream from '../assets/site/fabric_cream.webp'

/** The cloth itself, in the swatch shape the flat colours used. */
const FABRICS: Record<string, string> = {
  chocolate: fabricChocolate,
  camel: fabricCamel,
  cream: fabricCream,
}

const Caret = () => (
  <svg width="8" height="10" viewBox="0 0 8 10" aria-hidden="true">
    <path d="M8 0v10L0 5z" fill="#f6c400" />
  </svg>
)

/** The heart that pulses behind the wedding day in the calendar strip. */
const Heart = () => (
  <svg
    data-pulse=""
    data-base="translate(-50%, -47%)"
    width="50"
    height="48"
    viewBox="0 0 50 48"
    aria-hidden="true"
    style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -47%)' }}
  >
    <path
      d="M25 43C14 36 5 28 4.5 18.5 4 10.5 9.5 5.5 15.5 6c4.4.4 7.6 3.4 9.5 7.6 1.9-4.2 5.1-7.2 9.5-7.6 6-.5 11.5 4.5 11 12.5C45 28 36 36 25 43z"
      fill="rgba(232, 111, 72, 0.18)"
      stroke="none"
    />
    <path
      d="M23.5 43.5C12.5 36.5 4 28.5 4 18.2 4 10.4 9.8 5.4 15.8 6.1c4.2.5 7.3 3.6 9.2 7.8 2-4.4 5.4-7.6 10-7.9 6.2-.4 11.2 4.8 10.6 12.6-.7 9.4-9.3 17.3-19.8 23.9-1.2.8-2.5.3-3.9-.6"
      fill="none"
      stroke="#e8774f"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M38.5 9.5c2.3 1.2 3.6 3.4 3.7 6" fill="none" stroke="#fdffca" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
  </svg>
)

/** The gold glints that catch the eye as this section scrolls past. */
const SPARKS: SparkSpec[] = [
  { left: '9%', top: '11%', size: 25, delay: 800 },
  { left: '86%', top: '16%', size: 21, delay: 2400, dur: 5000 },
  { left: '13%', top: '55%', size: 19, delay: 3300, dur: 3800 },
  { left: '86%', top: '60%', size: 27, delay: 1200 },
  { left: '30%', top: '90%', size: 17, delay: 2900, dur: 5200 },
  { left: '70%', top: '88%', size: 23, delay: 150 },
]

export function ColoursVenue() {
  return (
    <section
      style={{
        position: 'relative',
        minHeight: 757,
        boxSizing: 'border-box',
        padding: '56px 16px 76px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: '#fdffca',
      }}
    >
      <Sparkles specs={SPARKS} tone="light" />
      <TitleBanner frame="plain" color="#f6c400">
        {words.coloursHeading}
      </TitleBanner>

      <div data-reveal="up" style={{ width: 310, maxWidth: '100%', marginTop: 18, textAlign: 'left' }}>
        {colours.map((c, i) => (
          <div key={c.label}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginTop: i === 0 ? 0 : 26,
                fontSize: 18,
                color: '#f6c400',
              }}
            >
              <Caret />
              {c.label}
            </div>
            <div style={{ paddingLeft: 62, marginTop: 2, fontSize: 16 }}>{c.text}</div>
            <div style={{ paddingLeft: 62, marginTop: 6, display: 'flex', gap: 34 }}>
              {c.swatches.map((s) => (
                <span
                  key={s}
                  style={{
                    width: 87,
                    height: 42,
                    borderRadius: 3,
                    backgroundImage: `url(${FABRICS[s]})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    boxShadow: 'inset 0 0 0 1px rgba(253, 255, 202, 0.25)',
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <TitleBanner frame="plain" color="#f6c400" style={{ marginTop: 44 }}>
        {words.venueHeading}
      </TitleBanner>

      <p data-reveal="up" style={{ margin: '22px 0 0', fontSize: 18, fontWeight: 600, lineHeight: 2 }}>
        {venue.lead}
      </p>
      <p data-reveal="up" style={{ margin: 0, fontSize: 22, fontWeight: 600, lineHeight: 2 }}>
        {venue.name}
      </p>
      <p data-reveal="up" style={{ margin: 0, fontSize: 18, fontWeight: 600, lineHeight: 2 }}>
        {venue.detail}
      </p>

      <MapButton href={venue.mapsUrl} background="#fdffca" color="#526600" />

      <div
        data-reveal="up"
        style={{ marginTop: 62, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 22 }}
      >
        <span style={{ fontSize: 34, lineHeight: 1.3 }}>{calendar.month}</span>
        <span style={{ fontFamily: "'Inria Serif', serif", fontSize: 32, fontWeight: 700 }}>{calendar.year}</span>
      </div>

      <div
        data-reveal="up"
        style={{
          width: 337,
          maxWidth: '100%',
          marginTop: 8,
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          fontSize: 14,
        }}
      >
        {calendar.weekdays.map((d, i) => (
          <span
            key={d}
            style={
              i === calendar.highlightWeekday
                ? { fontSize: 17, fontWeight: 600, textDecoration: 'underline' }
                : undefined
            }
          >
            {d}
          </span>
        ))}
      </div>

      <div
        data-reveal="up"
        style={{
          width: 337,
          maxWidth: '100%',
          marginTop: 14,
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          alignItems: 'center',
          fontFamily: "'Gotu', sans-serif",
          fontSize: 16,
        }}
      >
        {calendar.days.map((d) =>
          d === calendar.highlightDay ? (
            <span
              key={d}
              style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', height: 40 }}
            >
              <Heart />
              <span style={{ position: 'relative', fontFamily: "'Inria Serif', serif", fontSize: 22, fontWeight: 700 }}>
                {d}
              </span>
            </span>
          ) : (
            <span key={d}>{d}</span>
          ),
        )}
      </div>
    </section>
  )
}
