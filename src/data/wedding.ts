/**
 * Every wedding fact lives here. Nothing in this file is invented —
 * each value came from the brief or from the printed card.
 *
 * Items marked NEEDS CONFIRMATION were incomplete or contradictory in the
 * brief and are reproduced exactly as supplied. Do not guess at them.
 */

export type Bilingual = { kh: string; en: string }

export const couple = {
  groom: {
    name: { kh: 'សួន ធារិទ្ធ', en: 'SUON THEARITH' } as Bilingual,
    short: { kh: 'ធារិទ្ធ', en: 'Rith' } as Bilingual,
    parents: {
      // NEEDS CONFIRMATION — the brief's Khmer (សួន ផល្លី) and English (DY SOPHAL)
      // name different people, and the mother's Khmer name is a single letter.
      father: { kh: 'សួន ផល្លី', en: 'DY SOPHAL' } as Bilingual,
      mother: { kh: 'ហ', en: 'HANG VANNY' } as Bilingual,
    },
  },
  bride: {
    name: { kh: 'សេង ស្រីដែន', en: 'SENG SREYDEN' } as Bilingual,
    short: { kh: 'ស្រីដែន', en: 'Den' } as Bilingual,
    parents: {
      // NEEDS CONFIRMATION — no father was supplied; the mother's Khmer name
      // appears truncated.
      father: null,
      mother: { kh: 'ស៊ឹម ញ៉', en: 'SOEM NHOR' } as Bilingual,
    },
  },
} as const

/** Sunday 3 January 2027, Asia/Phnom_Penh (UTC+7). */
export const dateTime = {
  iso: '2027-01-03',
  tz: '+07:00',
  /** First item on the programme — what the countdown counts down to. */
  startsAt: '2027-01-03T06:30:00+07:00',
  /** Reception sitting, used as the .ics end bound. */
  endsAt: '2027-01-03T21:00:00+07:00',
  row: {
    weekday: { kh: 'ថ្ងៃអាទិត្យ', en: 'Sunday' } as Bilingual,
    day: { kh: 'ទី៣', en: '3' } as Bilingual,
    month: { kh: 'ខែមករា', en: 'January' } as Bilingual,
    year: { kh: 'ឆ្នាំ២០២៧', en: '2027' } as Bilingual,
  },
  lunar: {
    kh: 'ត្រូវនឹងថ្ងៃអាទិត្យ ១០រោច ខែមិគសិរ ឆ្នាំមមី អដ្ឋស័ក ពុទ្ធសករាជ ២៥៧០',
    en: 'Sunday, 10th waning moon of Migasira, Year of the Horse, B.E. 2570',
  } as Bilingual,
}

export type Rite = {
  /** Khmer numerals, exactly as printed. */
  time: Bilingual
  title: Bilingual
  /** Which line icon draws for this rite. */
  icon: 'gather' | 'procession' | 'offering' | 'rings' | 'blessing' | 'haircut' | 'bow' | 'feast'
}

export const programme: Rite[] = [
  {
    time: { kh: '៦:៣០ ព្រឹក', en: '6:30 AM' },
    title: {
      kh: 'ជួបជុំបងប្អូន និងភ្ញៀវកិត្តិយសរៀបចំពិធីហែជំនួន',
      en: 'Family and honoured guests gather to form the gift procession',
    },
    icon: 'gather',
  },
  {
    time: { kh: '៧:០០ ព្រឹក', en: '7:00 AM' },
    title: { kh: 'ពិធីហែជំនួន (កំណត់) ចូលរោងជ័យ', en: 'The gift procession enters the pavilion' },
    icon: 'procession',
  },
  {
    time: { kh: '៧:៣០ ព្រឹក', en: '7:30 AM' },
    title: { kh: 'ពិធីនិយាយជើងការ និងរៀបរាប់ផ្លែឈើ', en: 'Formal address and presentation of the fruits' },
    icon: 'offering',
  },
  {
    time: { kh: '៨:០០ ព្រឹក', en: '8:00 AM' },
    title: { kh: 'ពិធីបំពាក់ចិញ្ចៀន', en: 'Exchange of rings' },
    icon: 'rings',
  },
  {
    time: { kh: '៨:៣០ ព្រឹក', en: '8:30 AM' },
    title: { kh: 'ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត', en: 'Chanting of blessings' },
    icon: 'blessing',
  },
  {
    time: { kh: '១០:០០ ព្រឹក', en: '10:00 AM' },
    title: { kh: 'ពិធីកាត់សក់បង្កក់សិរីកូនប្រុស កូនស្រី', en: 'The hair-cutting ceremony for the bride and groom' },
    icon: 'haircut',
  },
  {
    time: { kh: '១១:០០ ព្រឹក', en: '11:00 AM' },
    title: { kh: 'ពិធីសំពះផ្ទឹម និងសែនចងដៃ', en: 'The bowing ceremony and the tying of the wrists' },
    icon: 'bow',
  },
  {
    time: { kh: '៥:០០ ល្ងាច', en: '5:00 PM' },
    title: { kh: 'អញ្ជើញភ្ញៀវកិត្តិយសពិសារភោជនាហារ', en: 'Honoured guests are invited to dine' },
    icon: 'feast',
  },
]

export const venue = {
  name: { kh: 'ឌី ធើរអស ធីខេ', en: 'The Terrace TK' } as Bilingual,
  address: {
    kh: 'អគារលេខ៥៩ ផ្លូវលេខ៣៣៧ សង្កាត់បឹងកក់ទី១ ខណ្ឌទួលគោក រាជធានីភ្នំពេញ',
    en: '#59, Street 337, Sangkat Boeung Kak 1, Khan Toul Kork, Phnom Penh',
  } as Bilingual,
  /** Resolved from the supplied goo.gl/maps/LgoLHXBiKLVFx3pk9 short link. */
  lat: 11.5835735,
  lng: 104.8933314,
  mapsUrl: 'https://goo.gl/maps/LgoLHXBiKLVFx3pk9',
}

export const embedMapSrc = `https://maps.google.com/maps?q=${venue.lat},${venue.lng}&output=embed`

export const gift = {
  /** KHQR / ABA transfer code supplied with the brief. */
  qr: [{ src: '/gift/khqr-aba.png', label: { kh: 'ABA · KHQR', en: 'ABA · KHQR' } as Bilingual }],
}

export const music = {
  /** Source track supplied in the brief (YouTube). Replace `file` with a
   *  licensed local mp3 before going live — YouTube cannot be streamed
   *  directly as a background audio element. */
  sourceUrl: 'https://www.youtube.com/watch?v=Mn_qLC7_ueA',
  file: '/audio/theme.mp3',
}

export const site = {
  /** Absolute URL is required for og:image to render in Telegram/Messenger. */
  url: 'https://rith-den.vercel.app',
  credit: 'Rith x Den',
}
