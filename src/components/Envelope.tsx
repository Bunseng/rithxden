import { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { NameLogo } from './NameLogo'
import { WaxSeal } from './WaxSeal'
import { useApp, useReducedMotion } from '../hooks/useAppState'
import { photos, src as photoSrc } from '../data/gallery'
import './Envelope.css'

gsap.registerPlugin(CustomEase)

/** One signature ease for the whole opening: a slow settle, never springy. */
const SETTLE = CustomEase.create('settle', 'M0,0 C0.22,0 0.1,1 1,1')
/** For the fold — leaves slowly, travels, arrives slowly. */
const FOLD = CustomEase.create('fold', 'M0,0 C0.5,0 0.2,1 1,1')

type Props = { onOpened: () => void }

export function Envelope({ onOpened }: Props) {
  const { t, lang, open } = useApp()
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const opening = useRef(false)
  const idle = useRef<gsap.core.Tween | null>(null)

  // ---- entrance -------------------------------------------------------
  useEffect(() => {
    if (!root.current) return
    const el = root.current

    if (reduced) return

    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 0.2 })
        .fromTo('.env-body', { opacity: 0, y: 26, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 1.3, ease: SETTLE }, 0)
        .fromTo('.env-title', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out' }, 0.25)
        .fromTo('.env-sub', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 0.42)
        .fromTo('.env-hint', { opacity: 0 }, { opacity: 1, duration: 0.9 }, 0.95)
    }, el)

    return () => ctx.revert()
  }, [reduced])

  // ---- idle float + pointer tilt -------------------------------------
  useEffect(() => {
    if (reduced || !root.current) return
    const tilt = root.current.querySelector<HTMLElement>('.env-tilt')
    if (!tilt) return

    idle.current = gsap.to(tilt, { y: -8, duration: 3.8, ease: 'sine.inOut', yoyo: true, repeat: -1 })

    const qx = gsap.quickTo(tilt, 'rotateY', { duration: 1.1, ease: 'power3.out' })
    const qy = gsap.quickTo(tilt, 'rotateX', { duration: 1.1, ease: 'power3.out' })

    const onMove = (e: PointerEvent) => {
      if (opening.current) return
      qx((e.clientX / window.innerWidth - 0.5) * 2 * 7)
      qy((e.clientY / window.innerHeight - 0.5) * 2 * -5)
    }
    // Android exposes orientation without a permission prompt; iOS needs a
    // gesture-gated request, which we do not want before the first tap.
    const onTilt = (e: DeviceOrientationEvent) => {
      if (opening.current || e.gamma == null || e.beta == null) return
      qx(gsap.utils.clamp(-8, 8, e.gamma * 0.3))
      qy(gsap.utils.clamp(-6, 6, (e.beta - 45) * -0.15))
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
    gsap.to(tilt, { rotateX: 0, rotateY: 0, rotateZ: 0, y: 0, duration: 0.6, ease: 'power2.out' })

    if (reduced) {
      gsap.to(el, { opacity: 0, duration: 0.45, onComplete: onOpened })
      return
    }

    el.classList.add('is-opening')
    const tl = gsap.timeline({ onComplete: onOpened })

    tl
      // the words step back and let the object have the screen
      .to(q('.env-words'), { opacity: 0, y: -14, duration: 0.8, ease: 'power2.in' }, 0)
      .to(q('.env-hint'), { opacity: 0, duration: 0.35 }, 0)

      // 1. the seal is pressed
      .to(q('.env-seal'), { scale: 0.94, duration: 0.5, ease: 'power2.inOut' }, 0.05)
      .to(q('.env-seal__shadow'), { scale: 0.82, opacity: 0.46, duration: 0.5 }, 0.05)

      // 2. lifted, its shadow spreading and softening underneath it
      .to(q('.env-seal'), { scale: 1.16, z: 86, duration: 1.0, ease: SETTLE }, 0.6)
      .to(q('.env-seal__shadow'), { scale: 2.1, opacity: 0.2, filter: 'blur(11px)', duration: 1.0 }, 0.6)

      // 3. set aside, off screen
      .to(q('.env-seal'), { x: '-58vw', y: '26vh', rotate: -34, opacity: 0, duration: 1.0, ease: 'power2.in' }, 1.5)
      .to(q('.env-seal__shadow'), { opacity: 0, duration: 0.5 }, 1.5)

      // 4. the flap folds back through 180°, its cast shadow lifting with it
      .to(
        flap,
        {
          rotateX: -180,
          duration: 1.9,
          ease: FOLD,
          onUpdate() {
            // Past 90° the flap is genuinely behind the card, so it has to
            // stop painting over it.
            const past = (gsap.getProperty(flap, 'rotateX') as number) < -90
            flap.style.zIndex = past ? '1' : '5'
          },
        },
        1.75,
      )
      .to(q('.env-flapshadow'), { opacity: 0, scaleY: 0.35, duration: 1.2, ease: 'power2.in' }, 1.75)

      // 5. the card is drawn up out of the pocket at a slight angle, its
      //    shadow deepening as it leaves the paper
      .to(q('.env-card'), { y: '-47%', rotateZ: -2.2, duration: 1.6, ease: SETTLE }, 3.3)
      .to(
        q('.env-card'),
        { boxShadow: 'inset 0 0 0 1px rgb(208 189 136 / .5), 0 3px 7px rgb(20 26 6 / .3), 0 26px 56px rgb(20 26 6 / .5)', duration: 1.6 },
        3.3,
      )
      .to(q('.env-card__inner'), { opacity: 1, duration: 1.2, ease: 'power2.out' }, 3.5)
      .to(q('.env-body'), { y: 30, duration: 1.6, ease: SETTLE }, 3.3)

      // 6. the envelope drops out of frame, leaving the card behind
      .to(q('.env-body'), { y: '118vh', rotateZ: 3.5, duration: 1.1, ease: 'power2.in' }, 4.55)
      .to(q('.env-contact'), { opacity: 0, duration: 0.5 }, 4.55)

      // 7. the card comes to the camera
      .to(q('.env-card'), { y: '-52%', rotateZ: 0, scale: 1.6, z: 200, duration: 1.3, ease: SETTLE }, 4.8)

      // 8. fade through dark into the cover
      .to(q('.env-fade'), { opacity: 1, duration: 0.75, ease: 'power2.in' }, 5.5)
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

      <div className="env-words">
        <h1 className="env-title ceremony">{t('envelopeTitle')}</h1>
        <p className="env-sub">{lang === 'kh' ? 'The Wedding Invitation' : 'សិរីសួស្តីអាពាហ៍ពិពាហ៍'}</p>
      </div>

      <div className="env-stage">
        <div className="env-tilt">
          <button className="env-body" onClick={handleOpen} aria-label={t('envelopeHint')}>
            {/* contact shadow on the ground beneath the envelope */}
            <span className="env-contact" aria-hidden="true" />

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

            {/* scalloped flap: olive outside, lining on its back */}
            <span className="env-flap">
              <span className="env-flap__face env-flap__front paper-olive">
                <NameLogo variant="mark" className="env-flap__logo nl--on-dark" />
                <span className="env-flap__rule" aria-hidden="true" />
              </span>
              <span className="env-flap__face env-flap__back paper-lining" />
            </span>

            <WaxSeal className="env-seal" />
            <span className="env-seal__shadow" />
            <span className="env-seal__ring" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="env-hint kh">{t('envelopeHint')}</p>
      <div className="env-fade" aria-hidden="true" />
    </div>
  )
}
