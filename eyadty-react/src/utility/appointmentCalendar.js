import { t, translate } from '../i18n/index.js'
const escapeText = value => String(value ?? '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
const timestamp = value => new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')

function foldLine(value) {
  const encoder = new TextEncoder()
  const lines = []
  let line = ''
  let bytes = 0
  for (const character of value) {
    const size = encoder.encode(character).length
    if (bytes + size > 74) {
      lines.push(line)
      line = ' '
      bytes = 1
    }
    line += character
    bytes += size
  }
  return [...lines, line].join('\r\n')
}

export function downloadAppointmentCalendar(appointment) {
  const contents = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Eyadty//Appointments//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', `UID:appointment-${appointment.id}@eyadty.invalid`,
    `DTSTAMP:${timestamp(Date.now())}`, `DTSTART:${timestamp(appointment.startsAt)}`, `DTEND:${timestamp(appointment.endsAt)}`,
    `SUMMARY:${escapeText(t('appointmentWith', { value0: translate(appointment.doctorName) }))}`,
    `DESCRIPTION:${escapeText(t('appointmentCheckEyadtyForTheLatestAppointmentStatus', { value0: translate(appointment.departmentName), value1: translate(appointment.id) }))}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].map(foldLine).join('\r\n') + '\r\n'
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/calendar;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `eyadty-appointment-${appointment.id}.ics`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
