import { useMusic } from '../motion/useMusic'
import tfCream from '../assets/site/tf_cream.svg'

const ICON_BTN: React.CSSProperties = {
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
}

/** The cream control bar. The player itself lives in MusicProvider. */
export function MusicPlayer() {
  const { titles, index, select, ready, playing, time, progress, seek, toggle, next, hasNext } = useMusic()

  return (
    <>
      {/* the whole playlist, the playing one picked out; tapping a title
          switches to it */}
      <ul
        data-reveal="up"
        style={{ listStyle: 'none', margin: '16px 0 0', padding: 0, display: 'grid', gap: 2 }}
      >
        {titles.map((t, i) => (
          <li key={t}>
            <button
              type="button"
              onClick={() => select(i)}
              aria-current={i === index ? 'true' : undefined}
              style={{
                border: 0,
                background: 'none',
                padding: '1px 4px',
                font: 'inherit',
                cursor: 'pointer',
                fontSize: i === index ? 18 : 15,
                fontWeight: i === index ? 700 : 500,
                lineHeight: 1.5,
                color: i === index ? '#fdffca' : '#fdffca',
                opacity: i === index ? 1 : 0.6,
              }}
            >
              {t}
            </button>
          </li>
        ))}
      </ul>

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
            style={ICON_BTN}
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

          {hasNext ? (
            <button type="button" onClick={next} aria-label="បទបន្ទាប់" style={ICON_BTN}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M1 1.5l7 4.5-7 4.5z" fill="currentColor" />
                <rect x="9" y="1.5" width="2" height="9" fill="currentColor" />
              </svg>
            </button>
          ) : (
            <span style={{ width: 24, height: 24 }} aria-hidden="true" />
          )}
        </div>
      </div>

      {/* The seek line. A range input rather than a hand-rolled bar, so
          dragging, tapping anywhere along it and the arrow keys all work
          without writing any of it. --p paints the part already played. */}
      <input
        data-reveal="zoom"
        className="seek"
        type="range"
        min={0}
        max={1000}
        step={1}
        value={Math.round(progress * 1000)}
        onChange={(e) => seek(Number(e.target.value) / 1000)}
        disabled={!ready}
        aria-label="រំកិលបទចម្រៀង"
        style={{ '--p': `${progress * 100}%`, width: 236, maxWidth: '100%' } as React.CSSProperties}
      />
    </>
  )
}
