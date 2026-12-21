import { Lines, MapButton, TitleBanner } from './bits'
import { programme, venue, words } from '../data/wedding'
import paper from '../assets/site/paper.webp'

import pAb13 from '../assets/site/p_ab13.svg'
import pJumNun from '../assets/site/p_jum_nun.svg'
import pRings from '../assets/site/p_rings.svg'
import pMonk from '../assets/site/p_monk.svg'
import pHairCut from '../assets/site/p_hair_cut.svg'
import pLunch from '../assets/site/p_lunch.svg'
import pDinner from '../assets/site/p_dinner.svg'
import familyCeremony from '../assets/site/family_ceremony_icon_transparent.png'

const ICONS: Record<string, string> = {
  p_ab13: pAb13,
  p_jum_nun: pJumNun,
  p_rings: pRings,
  p_monk: pMonk,
  p_hair_cut: pHairCut,
  p_lunch: pLunch,
  p_dinner: pDinner,
  family_ceremony: familyCeremony,
}

export function Programme() {
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: 887,
        boxSizing: 'border-box',
        padding: '58px 0 78px',
        background: '#f4f3ef',
      }}
    >
      <img
        src={paper}
        alt=""
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />

      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <TitleBanner frame="dkgold" color="#a07f00" fontSize={24}>
          {words.programmeHeading}
        </TitleBanner>

        <p data-reveal="up" style={{ margin: '12px 0 0', fontSize: 18, fontWeight: 500, color: '#a07f00' }}>
          {words.dateLine}
        </p>

        <div
          style={{
            width: '100%',
            marginTop: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            textAlign: 'left',
            boxSizing: 'border-box',
            paddingLeft: '20.6%',
          }}
        >
          {programme.map((rite) => (
            <div key={rite.time} data-reveal="left" style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
              {rite.framed ? (
                // the wide drawing keeps the bordered slot the original
                // design reserved for this row
                <span
                  style={{
                    flex: '0 0 auto',
                    width: 56,
                    height: 56,
                    border: '1px solid #4d4f3e',
                    borderRadius: 8,
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={ICONS[rite.icon]}
                    alt=""
                    aria-hidden="true"
                    style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 3, boxSizing: 'border-box' }}
                  />
                </span>
              ) : (
                <img
                  src={ICONS[rite.icon]}
                  alt=""
                  aria-hidden="true"
                  style={{ flex: '0 0 auto', width: 56, height: 56 }}
                />
              )}
              <div>
                <div style={{ fontSize: 16, fontWeight: 500, color: '#556907' }}>{rite.time}</div>
                <div style={{ fontSize: 18, fontWeight: 500, lineHeight: 1.3, color: '#475900' }}>
                  <Lines lines={rite.title} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <p data-reveal="up" style={{ margin: '18px 12px 0', fontSize: 20, fontWeight: 500, color: '#475900' }}>
          {venue.programmeLine}
        </p>

        <div style={{ marginTop: 14 }}>
          <MapButton href={venue.mapsUrl} background="#475900" color="#fdffca" />
        </div>
      </div>
    </section>
  )
}
