import { scallopEdge, scallopRect, archPath } from '../lib/scallop'

/**
 * Mounted once, near the root. Every clip-path in the page points at one of
 * these ids, so the shapes stay crisp at any size and are defined in exactly
 * one place.
 */
export function ClipDefs() {
  return (
    <svg aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0 }}>
      <defs>
        <clipPath id="flap-scallop" clipPathUnits="objectBoundingBox">
          <path d={scallopEdge()} />
        </clipPath>
        <clipPath id="frame-scallop" clipPathUnits="objectBoundingBox">
          <path d={scallopRect()} />
        </clipPath>
        <clipPath id="frame-arch" clipPathUnits="objectBoundingBox">
          <path d={archPath()} />
        </clipPath>
      </defs>
    </svg>
  )
}
