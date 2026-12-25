import { messages, getLocale } from '../i18n/index.js'
const zone = 'Asia/Amman'
export const days = [messages.sunday, messages.monday, messages.tuesday, messages.wednesday, messages.thursday, messages.friday, messages.saturday]
export const isId = value => /^[1-9]\d*$/.test(String(value)) && Number.isSafeInteger(Number(value)) && Number(value) <= 2147483647
export const initials = name => (name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]).join('').toUpperCase()
export const formatDate = value => value ? new Intl.DateTimeFormat(getLocale(), { timeZone: zone, dateStyle: 'medium' }).format(new Date(value)) : '—'
export const formatTime = value => value ? new Intl.DateTimeFormat(getLocale(), { timeZone: zone, timeStyle: 'short' }).format(new Date(value)) : '—'
export const formatDateTime = value => value ? `${formatDate(value)} · ${formatTime(value)}` : '—'
export const slotTime = value => value?.slice(0, 5) ?? ''
export function clinicDateKey(value) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(value))
  const part = type => parts.find(item => item.type === type).value
  return `${part('year')}-${part('month')}-${part('day')}`
}
export function clinicToday() {
  return clinicDateKey(new Date())
}
export function slotTimestamp(date, time) {
  const offset = new Intl.DateTimeFormat('en', { timeZone: zone, timeZoneName: 'longOffset' })
    .formatToParts(new Date(`${date}T12:00:00Z`)).find(part => part.type === 'timeZoneName').value.replace('GMT', '') || '+00:00'
  return `${date}T${time.length === 5 ? `${time}:00` : time}${offset}`
}
export const bookingEnabled = doctor => Boolean(doctor?.isActive && doctor.isBookingEnabled && doctor.departmentBookingEnabled)
export const canCancel = (appointment, now = Date.now()) => appointment.status === "Booked" && !appointment.cancelledAt && new Date(appointment.startsAt).getTime() > now
export const invalidatesOnSuccess = tags => (_result, error) => error ? [] : tags

export const appointmentStatus = (appointment, now) => !appointment.cancelledAt && appointment.status === "Booked" && new Date(appointment.endsAt).getTime() <= now ? "Ended" : appointment.status
