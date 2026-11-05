/**
 * Every piece of UI copy, Khmer first. Wedding *facts* live in
 * src/data/wedding.ts — this file is only language.
 */

export type Lang = 'kh' | 'en'

export const strings = {
  // ---- envelope -------------------------------------------------------
  envelopeTitle: { kh: 'សិរីសួស្តីអាពាហ៍ពិពាហ៍', en: 'The Wedding Invitation' },
  envelopeHint: { kh: 'ប៉ះដើម្បីបើកធៀប', en: 'Tap to open' },

  // ---- cover ----------------------------------------------------------
  coverTitle: { kh: 'សិរីសួស្តីអាពាហ៍ពិពាហ៍', en: 'The Wedding Invitation' },
  coverInvite: { kh: 'សូមគោរពអញ្ជើញ', en: 'Together with our families' },
  scrollCue: { kh: 'អូសចុះក្រោម', en: 'Scroll' },

  // ---- formal words ---------------------------------------------------
  formalWords: {
    kh: 'ដើម្បីប្រសិទ្ធពរជ័យសិរីសួស្តីមង្គល ក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍ របស់កូនប្រុស កូនស្រី យើងខ្ញុំ ជាទីស្រឡាញ់រាប់អាន',
    en: 'to bestow your blessings upon the marriage of our beloved son and daughter.',
  },
  groomParentsHeading: { kh: 'មាតាបិតាកូនកំលោះ', en: "The groom's parents" },
  brideParentsHeading: { kh: 'មាតាបិតាកូនក្រមុំ', en: "The bride's parents" },
  /** Khmer convention: "លោក X" on one line, "និងលោកស្រី Y" on the next. */
  mr: { kh: 'លោក', en: 'Mr.' },
  andMrs: { kh: 'និងលោកស្រី', en: 'and Mrs.' },
  mrs: { kh: 'លោកស្រី', en: 'Mrs.' },

  // ---- the couple -----------------------------------------------------
  coupleHeading: { kh: 'កូនកំលោះ និងកូនក្រមុំ', en: 'The couple' },
  groomLabel: { kh: 'កូនកំលោះ', en: 'The groom' },
  brideLabel: { kh: 'កូនក្រមុំ', en: 'The bride' },

  // ---- countdown ------------------------------------------------------
  countdownHeading: { kh: 'រាប់ថយក្រោយ', en: 'Counting down' },
  days: { kh: 'ថ្ងៃ', en: 'days' },
  hours: { kh: 'ម៉ោង', en: 'hours' },
  minutes: { kh: 'នាទី', en: 'minutes' },
  seconds: { kh: 'វិនាទី', en: 'seconds' },
  blessingMarquee: {
    kh: 'សូមឱ្យគូស្វាមីភរិយាថ្មី មានសុខភាពល្អ មានសេចក្តីសុខ និងស្រឡាញ់គ្នាជារៀងរហូត',
    en: 'May the newlyweds be blessed with health, happiness and a love that lasts',
  },

  // ---- programme ------------------------------------------------------
  programmeHeading: { kh: 'កម្មវិធី', en: 'Programme' },

  // ---- love story -----------------------------------------------------
  storyHeading: { kh: 'រឿងរ៉ាវរបស់យើង', en: 'Our story' },
  storyKicker: { kh: 'ពីថ្ងៃដំបូង ដល់ថ្ងៃនេះ', en: 'From the first day to this one' },

  // ---- candlelight ----------------------------------------------------
  candleHeading: { kh: 'ពន្លឺទៀន', en: 'Candlelight' },
  candleHint: { kh: 'ប៉ះលើទឹក', en: 'Touch the water' },

  // ---- gallery --------------------------------------------------------
  galleryHeading: { kh: 'វិចិត្រសាល', en: 'Gallery' },
  galleryClose: { kh: 'បិទ', en: 'Close' },
  galleryPrev: { kh: 'មុន', en: 'Previous' },
  galleryNext: { kh: 'បន្ទាប់', en: 'Next' },

  // ---- venue ----------------------------------------------------------
  venueHeading: { kh: 'ទីកន្លែង', en: 'Venue' },
  openMaps: { kh: 'បើកផែនទី', en: 'Open Google Maps' },
  saveCalendar: { kh: 'រក្សាទុកក្នុងប្រតិទិន', en: 'Save to calendar' },

  // ---- gift -----------------------------------------------------------
  giftHeading: { kh: 'ចំណងដៃ', en: 'Wedding gift' },
  giftNote: {
    kh: 'ការមកចូលរួមរបស់លោកអ្នក គឺជាអំណោយដ៏ល្អបំផុតហើយ',
    en: 'Your presence is the greatest gift of all',
  },
  saveQr: { kh: 'រក្សាទុក QR', en: 'Save QR' },

  // ---- thank you ------------------------------------------------------
  thanksHeading: { kh: 'សូមអរគុណ', en: 'Thank you' },
  thanksBody: {
    kh: 'សូមថ្លែងអំណរគុណយ៉ាងជ្រាលជ្រៅ ចំពោះការអញ្ជើញចូលរួមរបស់លោកអ្នក',
    en: 'With our deepest thanks for sharing this day with us',
  },
  shareTelegram: { kh: 'ផ្ញើតាម Telegram', en: 'Share on Telegram' },
  shareMessenger: { kh: 'ផ្ញើតាម Messenger', en: 'Share on Messenger' },
  shareFacebook: { kh: 'ផ្ញើតាម Facebook', en: 'Share on Facebook' },
  copyLink: { kh: 'ចម្លងតំណភ្ជាប់', en: 'Copy link' },
  copied: { kh: 'បានចម្លងរួច', en: 'Copied' },

  // ---- chrome ---------------------------------------------------------
  musicOn: { kh: 'បិទតន្ត្រី', en: 'Mute music' },
  musicOff: { kh: 'បើកតន្ត្រី', en: 'Play music' },
  switchLang: { kh: 'English', en: 'ភាសាខ្មែរ' },
} as const

export type StringKey = keyof typeof strings

/**
 * Love-story captions. PLACEHOLDER COPY — these are the only words on the
 * site that were not supplied, written generically on purpose. Replace them
 * with the couple's own lines before going live.
 */
export const storyCaptions = [
  { kh: 'ថ្ងៃដែលយើងជួបគ្នាលើកដំបូង', en: 'The day we first met' },
  { kh: 'ស្នាមញញឹមដែលមិនអាចភ្លេចបាន', en: 'A smile neither of us could forget' },
  { kh: 'រាល់ថ្ងៃ យើងដើរទន្ទឹមគ្នា', en: 'Every day, walking side by side' },
  { kh: 'ហើយយើងសន្យាថានឹងនៅជាមួយគ្នា', en: 'And so we promised to stay' },
  { kh: 'ចាប់ពីថ្ងៃនេះតទៅ ជារៀងរហូត', en: 'From this day on, always' },
] as const

/** Khmer numerals, for the countdown and anywhere digits appear in Khmer mode. */
const KH_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩']

export const toKhmerDigits = (n: number | string) =>
  String(n).replace(/\d/g, (d) => KH_DIGITS[+d])

/** Format a number for the active language. */
export const num = (n: number, lang: Lang, pad = 0) => {
  const s = String(n).padStart(pad, '0')
  return lang === 'kh' ? toKhmerDigits(s) : s
}
