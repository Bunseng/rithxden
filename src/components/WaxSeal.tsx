import Seal from '../assets/elements/wax-seal.svg?react'

/**
 * The gold wax seal: uneven poured edge, lit with SVG specular lighting,
 * the crest pressed into it. All of that lives in the SVG — this wrapper
 * exists so GSAP has a plain HTML element to move in 3D (filters inside the
 * SVG are fine; a CSS filter out here would flatten the envelope's 3D).
 */
export function WaxSeal({ className = '' }: { className?: string }) {
  return (
    <span className={`seal ${className}`} aria-hidden="true">
      <Seal />
    </span>
  )
}
