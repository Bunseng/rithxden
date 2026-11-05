import { couple, dateTime, venue, site } from '../data/wedding'

/** iCalendar wants UTC basic format: 20270102T233000Z */
const toICS = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

/**
 * RFC 5545 requires CRLF line endings and lines folded at 75 octets.
 * Google Calendar tolerates long lines; Apple Calendar does not always.
 */
function fold(line: string) {
  const out: string[] = []
  let rest = line
  while (rest.length > 73) {
    out.push(rest.slice(0, 73))
    rest = ` ${rest.slice(73)}` // continuation lines begin with a space
  }
  out.push(rest)
  return out.join('\r\n')
}

const escape = (s: string) => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')

export function buildICS(lang: 'kh' | 'en') {
  const title =
    lang === 'kh'
      ? `ពិធីមង្គលការ ${couple.groom.name.kh} និង ${couple.bride.name.kh}`
      : `Wedding of ${couple.groom.name.en} & ${couple.bride.name.en}`

  const location = `${venue.name[lang]}, ${venue.address[lang]}`

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//rith-den//wedding//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:rith-den-${dateTime.iso}@${new URL(site.url).host}`,
    // a fixed stamp keeps the file byte-identical between downloads
    `DTSTAMP:${toICS(dateTime.startsAt)}`,
    `DTSTART:${toICS(dateTime.startsAt)}`,
    `DTEND:${toICS(dateTime.endsAt)}`,
    fold(`SUMMARY:${escape(title)}`),
    fold(`LOCATION:${escape(location)}`),
    fold(`DESCRIPTION:${escape(site.url)}`),
    fold(`URL:${site.url}`),
    `GEO:${venue.lat};${venue.lng}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    fold(`DESCRIPTION:${escape(title)}`),
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]

  return lines.join('\r\n')
}

export function downloadICS(lang: 'kh' | 'en') {
  const blob = new Blob([buildICS(lang)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'rith-den-wedding.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  // revoke on the next tick — Safari needs the URL alive through the click
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
