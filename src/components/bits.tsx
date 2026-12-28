import type { CSSProperties, ReactNode } from 'react'
import tfCream from '../assets/site/tf_cream.svg'
import tfDkGold from '../assets/site/tf_dkgold.svg'
import tfOrange from '../assets/site/tf_orange.svg'
import titleFrame from '../assets/site/title_frame.svg'
import titleFrame2 from '../assets/site/title_frame_2.svg'

const FRAMES = {
  cream: tfCream,
  dkgold: tfDkGold,
  orange: tfOrange,
  plain: titleFrame,
  tall: titleFrame2,
}

/**
 * A heading inside one of the banner frames with the floral end caps.
 * The frame is a background image behind the text, not a border, so the
 * caps keep their proportions at any width.
 */
export function TitleBanner({
  frame,
  color,
  children,
  width = 302,
  height = 50,
  aspect,
  fontSize = 22,
  fontWeight = 700,
  style,
  padding,
}: {
  frame: keyof typeof FRAMES
  color: string
  children: ReactNode
  width?: number | string
  height?: number
  /**
   * Width / height of the frame artwork. Given, the banner keeps that
   * ratio instead of a fixed height, so the decorative end caps are not
   * squashed when the frame is narrower than its design width.
   */
  aspect?: number
  fontSize?: number | string
  fontWeight?: number
  style?: CSSProperties
  padding?: string
}) {
  return (
    <div
      data-reveal="zoom"
      style={{
        position: 'relative',
        width,
        maxWidth: '100%',
        ...(aspect ? { aspectRatio: String(aspect) } : { height }),
        boxSizing: 'border-box',
        padding,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      <img
        src={FRAMES[frame]}
        alt=""
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
      <h2
        style={{
          position: 'relative',
          margin: 0,
          fontSize,
          fontWeight,
          lineHeight: 1.3,
          color,
          textAlign: 'center',
        }}
      >
        {children}
      </h2>
    </div>
  )
}

/**
 * A photo slot. Shows its caption on a flat ground until the photo loads;
 * if the file is missing the <img> removes itself and the caption stays —
 * the same graceful degradation the original had.
 */
export function PictureSlot({
  caption,
  src,
  ratio,
  fit = 'cover',
  position,
  background = '#e3e3de',
  color = '#5a5a50',
  fontSize = 13,
  style,
  onOpen,
  reveal = 'zoom',
  slot,
}: {
  caption: string
  src?: string
  ratio?: string
  fit?: 'cover' | 'contain'
  /** object-position: which part of the photo the crop keeps. */
  position?: string
  background?: string
  color?: string
  fontSize?: number
  style?: CSSProperties
  /** When given, the slot becomes a button that opens the full-screen view. */
  onOpen?: () => void
  /** Which way it comes in; null for the gallery, which moves its own. */
  reveal?: 'up' | 'left' | 'right' | 'zoom' | 'fade' | null
  /** Marks the slot so the full-screen view can find it to zoom from and to. */
  slot?: number
}) {
  const interactive = !!onOpen && !!src
  return (
    <div
      data-reveal={reveal ?? undefined}
      data-slot={slot}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? caption : undefined}
      onClick={onOpen}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onOpen()
              }
            }
          : undefined
      }
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        aspectRatio: ratio,
        background,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color,
        fontSize,
        cursor: interactive ? 'zoom-in' : undefined,
        ...style,
      }}
    >
      {caption}
      {src && (
        <img
          src={src}
          alt=""
          loading="lazy"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: fit, objectPosition: position }}
          onError={(e) => e.currentTarget.remove()}
        />
      )}
    </div>
  )
}

/** The pill link used for both "see the location" buttons. */
export function MapButton({ href, background, color }: { href: string; background: string; color: string }) {
  return (
    <a
      data-reveal="zoom"
      data-glow=""
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        marginTop: 14,
        width: 180,
        height: 36,
        borderRadius: 18,
        background,
        color,
        fontSize: 18,
        textDecoration: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      សូមចុចមើលទីតាំង
    </a>
  )
}

/** Joins lines with <br>, the way the original marked up its paragraphs. */
export function Lines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((l, i) => (
        <span key={i}>
          {l}
          {i < lines.length - 1 && <br />}
        </span>
      ))}
    </>
  )
}
