import { useApp } from '../hooks/useAppState'
import type { Bilingual } from '../data/wedding'

type Props = {
  heading: string
  father: Bilingual | null
  mother: Bilingual
}

/**
 * Khmer convention: "លោក X" on one line, "និងលោកស្រី Y" on the next — never
 * run together on a single line. When only one parent is listed the honorific
 * stands alone without the "និង".
 */
export function Parents({ heading, father, mother }: Props) {
  const { t, lang } = useApp()

  return (
    <div className="parents" data-rise>
      <p className="parents__heading kh">{heading}</p>
      <p className="parents__names kh">
        {father && (
          <>
            <span className="parents__line">
              <span className="parents__title">{t('mr')}</span> {father[lang]}
            </span>
            <span className="parents__line">
              <span className="parents__title">{t('andMrs')}</span> {mother[lang]}
            </span>
          </>
        )}
        {!father && (
          <span className="parents__line">
            <span className="parents__title">{t('mrs')}</span> {mother[lang]}
          </span>
        )}
      </p>
    </div>
  )
}
