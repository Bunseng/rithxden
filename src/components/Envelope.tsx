import { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { NameLogo } from './NameLogo'
import { WaxSeal } from './WaxSeal'
import Divider from '../assets/elements/divider.svg?react'
import { useApp, useReducedMotion } from '../hooks/useAppState'
import { photos, src as photoSrc } from '../data/gallery'
import './Envelope.css'

/**
 * Scalloped bottom edge for the flap, as an objectBoundingBox clipPath so it
 * stays crisp at any size. Quadratic bumps rather than a many-point polygon.
 */
function scallopPath(count = 9, base = 0.82, lift = 1.06) {
  let d = `M 0 0 L 1 0 L 1 ${base}`
  for (let i = 0; i < count; i++) {
    const x0 = 1 - i / count
    const x1 = 1 - (i + 1) / count
    d += ` Q ${(x0 + x1) / 2} ${lift} ${x1} ${base}`
  }
  return `${d} L 0 0 Z`
}

const SCALLOP = scallopPath()

type Props = { onOpened: () => void }

export function Envelope({ onOpened }: Props) {
  const { t, open } = useApp()
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const opening = useRef(false)
  const idle = useRef<gsap.core.Tween | null>(null)

  // ---- idle float + pointer tilt -------------------------------------
  useEffect(() => {
    if (reduced || !root.current) return
    const tilt = root.current.querySelector<HTMLElement>('.env-tilt')
    if (!tilt) return

    idle.current = gsap.to(tilt, {
      y: -10,
      rotateZ: 0.6,
      duration: 3.4,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    })

    const qx = gsap.quickTo(tilt, 'rotateY', { duration: 0.9, ease: 'power3.out' })
    const qy = gsap.quickTo(tilt, 'rotateX', { duration: 0.9, ease: 'power3.out' })

    const onMove = (e: PointerEvent) => {
      if (opening.current) return
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2
      qx(nx * 9)
      qy(-ny * 6)
    }
    // Android exposes orientation without a permission prompt; iOS needs a
    // gesture-gated request, which we do not want before the first tap.
    const onTilt = (e: DeviceOrientationEvent) => {
      if (opening.current || e.gamma == null || e.beta == null) return
      qx(gsap.utils.clamp(-10, 10, e.gamma * 0.35))
      qy(gsap.utils.clamp(-7, 7, (e.beta - 45) * -0.18))
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('deviceorientation', onTilt, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('deviceorientation', onTilt)
      idle.current?.kill()
    }
  }, [reduced])

  // ---- the opening ----------------------------------------------------
  const handleOpen = useCallback(() => {
    if (opening.current || !root.current) return
    opening.current = true
    open() // starts the music inside the tap gesture

    const el = root.current
    const q = gsap.utils.selector(el)
    const tilt = q('.env-tilt')[0] as HTMLElement
    const flap = q('.env-flap')[0] as HTMLElement

    idle.current?.kill()
    gsap.to(tilt, { rotateX: 0, rotateY: 0, rotateZ: 0, y: 0, duration: 0.5, ease: 'power2.out' })

    if (reduced) {
      gsap.to(el, { opacity: 0, duration: 0.4, onComplete: onOpened })
      return
    }

    const tl = gsap.timeline({ onComplete: onOpened })

    tl
      // 1. the seal is pressed
      .to(q('.env-seal'), { scale: 0.93, duration: 0.45, ease: 'power2.inOut' }, 0)
      .to(q('.env-seal__shadow'), { scale: 0.8, opacity: 0.5, duration: 0.45 }, 0)
      .add(() => q('.env-hint')[0]?.classList.add('is-going'), 0)
      .to(q('.env-hint'), { opacity: 0, y: 6, duration: 0.4 }, 0)
      .to(q('.env-title'), { opacity: 0, y: -10, duration: 0.8, ease: 'power2.in' }, 0.2)

      // 2. lifted, its shadow growing underneath it
      .to(q('.env-seal'), { scale: 1.18, z: 70, duration: 0.9, ease: 'power3.out' }, 0.5)
      .to(q('.env-seal__shadow'), { scale: 1.9, opacity: 0.22, filter: 'blur(9px)', duration: 0.9 }, 0.5)

      // 3. set aside, off screen
      .to(q('.env-seal'), { x: '-62vw', y: '28vh', rotate: -38, opacity: 0, duration: 0.9, ease: 'power2.in' }, 1.35)
      .to(q('.env-seal__shadow'), { opacity: 0, duration: 0.5 }, 1.35)

      // 4. the flap folds back through 180°, its cast shadow lifting with it
      .to(
        flap,
        {
          rotateX: -180,
          duration: 1.7,
          ease: 'power2.inOut',
          onUpdate() {
            // Past 90° the flap is genuinely behind the card, so it has to
            // stop painting over it.
            const past = (gsap.getProperty(flap, 'rotateX') as number) < -90
            flap.style.zIndex = past ? '1' : '5'
          },
        },
        1.6,
      )
      .to(q('.env-flapshadow'), { opacity: 0, scaleY: 0.4, duration: 1.1, ease: 'power2.in' }, 1.6)

      // 5. the card is drawn up out of the pocket, at a slight angle, while
      //    the envelope itself settles down a little
      .to(q('.env-card'), { y: '-46%', rotateZ: -2.4, duration: 1.4, ease: 'power2.inOut' }, 3.0)
      .to(q('.env-body'), { y: 34, duration: 1.4, ease: 'power2.inOut' }, 3.0)

      // 6. the envelope drops out of frame, leaving the card
      .to(q('.env-body'), { y: '115vh', rotateZ: 3, duration: 1.0, ease: 'power2.in' }, 4.05)

      // 7. the card comes to the camera
      .to(q('.env-card'), { y: '-52%', rotateZ: 0, scale: 1.55, z: 180, duration: 1.1, ease: 'power2.inOut' }, 4.25)
      // readable from the moment the card clears the flap, not only once it
      // has arrived at the camera
      .to(q('.env-card__inner'), { opacity: 1, duration: 1.1, ease: 'power2.out' }, 3.25)

      // 8. fade through dark into the cover
      .to(q('.env-fade'), { opacity: 1, duration: 0.7, ease: 'power2.in' }, 4.85)
  }, [open, onOpened, reduced])

  const bgPhoto = photos[0]

  return (
    <div ref={root} className="env-screen">
      {/* Blurred couple photo. Deliberately a sibling of the 3D stage — a CSS
          filter on any ancestor of a preserve-3d subtree flattens it. */}
      <div className="env-bg" aria-hidden="true">
        {bgPhoto && <img src={photoSrc(bgPhoto, 1280)} alt="" />}
      </div>
      <div className="env-bg__wash" aria-hidden="true" />

      <svg className="env-defs" aria-hidden="true">
        <defs>
          <clipPath id="flap-scallop" clipPathUnits="objectBoundingBox">
            <path d={SCALLOP} />
          </clipPath>
        </defs>
      </svg>

      <h1 className="env-title ceremony">{t('envelopeTitle')}</h1>

      <div className="env-stage">
        <div className="env-tilt">
          <button className="env-body" onClick={handleOpen} aria-label={t('envelopeHint')}>
            {/* back panel */}
            <span className="env-back paper-olive" />

            {/* the card, sitting down inside the pocket */}
            <span className="env-card paper-cream">
              <span className="env-card__inner">
                <NameLogo variant="full" className="env-card__logo nl--on-light" />
              </span>
            </span>

            {/* front pocket: three folded panels, each with its own fold edge */}
            <span className="env-pocket">
              <span className="env-panel env-panel--l paper-olive" />
              <span className="env-panel env-panel--r paper-olive" />
              <span className="env-panel env-panel--b paper-olive" />
            </span>

            {/* the shadow the closed flap casts down onto the pocket */}
            <span className="env-flapshadow" />

            {/* scalloped flap: olive outside, cream lining on its back */}
            <span className="env-flap">
              <span className="env-flap__face env-flap__front paper-olive">
                <NameLogo variant="mark" className="env-flap__logo nl--on-dark" />
                <Divider className="env-flap__rule" />
              </span>
              <span className="env-flap__face env-flap__back paper-lining" />
            </span>

            <WaxSeal className="env-seal" />
            <span className="env-seal__shadow" />
          </button>
        </div>
      </div>

      <p className="env-hint kh">{t('envelopeHint')}</p>
      <div className="env-fade" aria-hidden="true" />
    </div>
  )
}
