import type { Rite } from '../data/wedding'

/**
 * Line icons for the programme, one per rite. All stroke, no fill, so
 * DrawSVG can draw each one on as it scrolls into view.
 */
const PATHS: Record<Rite['icon'], string[]> = {
  // family gathering — three figures
  gather: [
    'M14 30c0-3 2-5 4.5-5S23 27 23 30',
    'M18.5 25a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    'M25 32c0-3.5 2.4-6 5.5-6s5.5 2.5 5.5 6',
    'M30.5 26a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z',
    'M8 33c0-2.6 1.7-4.4 3.9-4.4',
  ],
  // the gift procession — a carried tray and its path
  procession: [
    'M12 30h24',
    'M15 30c0-4 3.6-7 9-7s9 3 9 7',
    'M24 23v-4',
    'M19 16.5c1.6-2 3.4-3 5-3s3.4 1 5 3',
    'M10 36c4 2.6 24 2.6 28 0',
  ],
  // fruits presented on a pedestal tray
  offering: [
    'M11 27h26',
    'M14 27c0-5.5 4.5-9.5 10-9.5s10 4 10 9.5',
    'M24 36v-9',
    'M17 38h14',
    'M24 17.5c-1-2 0-3.6 1.6-4.4',
  ],
  // two rings
  rings: [
    'M20 28.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z',
    'M28 28.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z',
    'M20 13.2 21.6 10h4.8L28 13.2',
  ],
  // chanting — a lotus with rising light
  blessing: [
    'M24 32c-5 0-9-3-10-7 3-1.6 6-1.4 8 .4',
    'M24 32c5 0 9-3 10-7-3-1.6-6-1.4-8 .4',
    'M24 32c-2.6-3-2.6-8 0-12 2.6 4 2.6 9 0 12Z',
    'M24 13v-3M17.5 15l-2-2.4M30.5 15l2-2.4',
  ],
  // the hair-cutting
  haircut: [
    'M16 14l14 17',
    'M32 14 18 31',
    'M16.5 35a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z',
    'M31.5 35a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z',
  ],
  // សំពះ — joined hands
  bow: [
    'M20.5 34c-2.5-4-3.5-9-2-13.5.6-1.8 2-2 2.6-.3l2.9 8.3',
    'M27.5 34c2.5-4 3.5-9 2-13.5-.6-1.8-2-2-2.6-.3l-2.9 8.3',
    'M24 28.8V12',
    'M19 36h10',
  ],
  // the dinner
  feast: [
    'M12 31h24',
    'M15 31c0-5 4-9 9-9s9 4 9 9',
    'M24 22v-3.5',
    'M9 35h30',
    'M20 18.5c0-1.6 1.8-2.2 1.8-4M27 18.5c0-1.6-1.8-2.2-1.8-4',
  ],
}

export function RiteIcon({ icon, className }: { icon: Rite['icon']; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" fill="none">
      {PATHS[icon].map((d, i) => (
        <path
          key={i}
          d={d}
          className="rite-icon__path"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  )
}
