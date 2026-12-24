import DoctorRating from '../../components/doctor/DoctorRating'
import DateInput from '../../components/common/DateInput'
import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  useGetDoctorQuery,
  useGetDoctorHoursQuery,
  useGetAvailabilityQuery,
} from '../../store/api/doctorsApi'
import { useCreateAppointmentMutation, useGetMyAppointmentsQuery } from '../../store/api/appointmentsApi'
import QueryState from '../../components/common/QueryState'
import Page from '../../components/common/Page'
import BookingConfirmationModal from '../../components/appointments/BookingConfirmationModal'
import {
  bookingEnabled,
  clinicToday,
  days,
  isId,
  slotTime,
  slotTimestamp,
} from '../../utility/clinic'
import {
  panelClass,
  inputClass,
  buttonClass,
  secondaryClass,
} from '../../utility/styles'
import { getApiError } from '../../utility/apiError'
import Icon from '../../components/common/Icon'

function DoctorDetailsContent() {
  useTranslation()
  const { id } = useParams()
  const valid = isId(id)
  const doctorQuery = useGetDoctorQuery(id, { skip: !valid })
  const hoursQuery = useGetDoctorHoursQuery(id, { skip: !valid })
  const [params] = useSearchParams()
  const [today, setToday] = useState(clinicToday)
  const [date, setDate] = useState(() => {
    const value = params.get('date') ?? ''
    const parsed = new Date(`${value}T12:00:00Z`)
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value && value >= today ? value : today
  })
  const [time, setTime] = useState(() => params.get('time') ?? '')
  useEffect(() => {
    const refreshDate = () => setToday(clinicToday())
    const timer = setInterval(refreshDate, 60_000)
    window.addEventListener('focus', refreshDate)
    return () => { clearInterval(timer); window.removeEventListener('focus', refreshDate) }
  }, [])
  const [booking, setBooking] = useState(null)
  const [created, setCreated] = useState(null)
  const [feedback, setFeedback] = useState('')
  const session = useSelector((state) => state.auth)
  const myAppointmentsQuery = useGetMyAppointmentsQuery(undefined, {
    skip: session.role !== 'Patient' || !session.token,
  })
  const patientAppointmentsReady = session.role !== 'Patient' || !session.token || (
    !myAppointmentsQuery.isFetching && !myAppointmentsQuery.error &&
    Array.isArray(myAppointmentsQuery.currentData)
  )
  const navigate = useNavigate()
  const doctor = doctorQuery.currentData
  const availability = useGetAvailabilityQuery(
    { id, date },
    { skip: !valid || !date || date < today || !bookingEnabled(doctor) },
  )
  const [createAppointment, { isLoading, error, reset }] =
    useCreateAppointmentMutation()
  const availableSlots = availability.currentData ?? []
  const hasActiveAppointmentWithDoctor = session.role === 'Patient' && session.token && patientAppointmentsReady &&
    (myAppointmentsQuery.currentData ?? []).some((appointment) =>
      appointment.doctorId === Number(id) &&
      !appointment.cancelledAt &&
      appointment.status !== 'Completed',
    )
  const slots = session.role === 'Patient' && session.token && patientAppointmentsReady
    ? hasActiveAppointmentWithDoctor ? [] : availableSlots.filter((slot) => {
        const slotStart = new Date(slotTimestamp(date, slot.startTime)).getTime()
        const slotEnd = new Date(slotTimestamp(date, slot.endTime)).getTime()
        return !(myAppointmentsQuery.currentData ?? []).some((appointment) =>
          !appointment.cancelledAt &&
          new Date(appointment.startsAt).getTime() < slotEnd &&
          new Date(appointment.endsAt).getTime() > slotStart,
        )
      })
    : session.role === 'Patient' && session.token ? [] : availableSlots
  const selected = slots.find((slot) => slot.startTime === time)
  function changeDate(event) {
    setDate(event.target.value)
    setTime('')
    setFeedback('')
  }
  function reviewBooking() {
    if (!session.token) {
      const selection = new URLSearchParams({ date, time })
      navigate('/login', { state: { from: `/doctors/${id}?${selection}` } })
      return
    }
    if (!selected || session.role !== "Patient" || availability.error || availability.isFetching || !patientAppointmentsReady || date < today) return
    reset()
    setFeedback('')
    setCreated(null)
    setBooking({
      doctorId: Number(id),
      doctorName: doctor.fullName,
      departmentName: doctor.departmentName,
      startsAt: slotTimestamp(date, selected.startTime),
      endsAt: slotTimestamp(date, selected.endTime),
      sessionId: session.sessionId,
    })
  }
  async function confirmBooking() {
    if (isLoading || created || !booking || booking.sessionId !== session.sessionId) return
    const result = await createAppointment({
      doctorId: booking.doctorId,
      startsAt: booking.startsAt,
    })
    if (!result.error) {
      setCreated(result.data)
      setTime('')
      return
    }
    if (result.error.status === 409 || result.error.status === 400) {
      setFeedback(getApiError(result.error))
      setBooking(null)
      setTime('')
      availability.refetch()
    }
  }
  if (!valid) return <Page title={t('doctorNotFound')} />
  if (!doctor || doctorQuery.error)
    return (
      <Page title={t('doctorDetails')}>
        <QueryState query={doctorQuery} />
      </Page>
    )
  return (
    <Page
      title={translate(doctor.fullName)}
      description={`${translate(doctor.specialty)} · ${translate(doctor.departmentName)}`}
      actions={
        <Link to="/doctors" className={secondaryClass}>{t('allDoctors')}</Link>
      }
    >
      <DoctorRating doctorId={doctor.id} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className={panelClass}>
            <h2>{t('aboutTheDoctor')}</h2>
            <p className="mt-4 whitespace-pre-wrap break-words text-muted">
              {translate(doctor.bio ||
                messages.contactTheClinicForMoreInformationAboutThis)}
            </p>
            <p className="mt-4">{t('appointmentDuration')}{' '}{doctor.appointmentDurationMinutes}{' '}{t('minutePlural')}</p>
            <p className="mt-3 font-semibold text-primary-800">
              {translate(bookingEnabled(doctor)
                ? messages.availableForBooking
                : messages.bookingCurrentlyUnavailable)}
            </p>
          </section>
          <section className={panelClass}>
            <h2>{t('workingHours')}</h2>
            <p className="mt-2 text-sm text-muted">{t('allDatesAndTimesUseClinicTimeAsia')}</p>
            <QueryState
              query={hoursQuery}
              empty={!hoursQuery.currentData?.length}
              emptyMessage={t('noWorkingHoursAreCurrentlyPublished')}
            />
            <ul className="mt-4 divide-y divide-line">
              {!hoursQuery.error &&
                hoursQuery.currentData?.map((period, index) => (
                  <li key={index} className="flex justify-between gap-3 py-3">
                    <span>{translate(days[period.dayOfWeek])}</span>
                    <span>
                      {translate(slotTime(period.startTime))}–{translate(slotTime(period.endTime))}
                    </span>
                  </li>
                ))}
            </ul>
          </section>
        </div>
        <section className={`${panelClass} lg:sticky lg:top-28`}>
          <h2 className="flex items-center gap-3"><Icon name="calendar" className="text-primary-700" />{t('bookAnAppointment')}</h2>
          <p className="mt-3 text-sm text-muted">{t('chooseADatePickAnAvailableTimeThen')}</p>
          {bookingEnabled(doctor) ? (
            <>
              <label className="mt-6 block">
                <span className="mb-2 block font-semibold">{t('appointmentDate')}</span>
                <DateInput
                  required
                  min={today}
                  value={date}
                  onInput={changeDate}
                  onChange={changeDate}
                  className={inputClass}
                />
              </label>
              <div className="mt-3 flex flex-wrap gap-3"><button type="button" className="min-h-11 rounded-control px-3 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50" onClick={() => changeDate({ target: { value: clinicToday() } })}>{t('today')}</button><button type="button" className="min-h-11 rounded-control px-3 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50 disabled:opacity-50" disabled={!date || date < today || date >= '9999-12-31'} onClick={() => { const next = new Date(`${date}T12:00:00Z`); next.setUTCDate(next.getUTCDate() + 1); changeDate({ target: { value: next.toISOString().slice(0, 10) } }) }}>{t('nextDay')}<Icon name="arrow" className="ms-2 inline size-4" /></button></div>
              {session.role === 'Patient' && session.token ? <QueryState query={myAppointmentsQuery} /> : null}
              {date && date < today ? <p role="alert" className="mt-4 text-danger">{t('chooseTodayOrALaterDate')}</p> : date ? (
                <QueryState
                  query={availability}
                  empty={!slots.length}
                  emptyMessage={t(hasActiveAppointmentWithDoctor ? 'activeAppointmentWithDoctor' : 'noAvailableAppointmentsOnThisDateChooseAnother')}
                />
              ) : (
                <p className="mt-4">{t('chooseADateToSeeAvailableTimes')}</p>
              )}
              <div
                role="group"
                aria-label={t('availableAppointmentTimes')}
                className="mt-5 flex flex-wrap gap-3"
              >
                {!availability.error &&
                  slots.map((slot) => (
                    <button
                      key={slot.startTime}
                      aria-pressed={slot.startTime === time}
                      disabled={availability.isFetching || isLoading || !patientAppointmentsReady}
                      onClick={() => setTime(slot.startTime)}
                      className={
                        slot.startTime === time ? buttonClass : secondaryClass
                      }
                    >
                      {translate(slotTime(slot.startTime))}–{translate(slotTime(slot.endTime))}
                    </button>
                  ))}
              </div>
              {selected && !availability.error && !availability.isFetching && date >= today ? <p role="status" className="mt-5 flex items-center gap-2 rounded-control bg-primary-50 p-4 text-sm font-semibold text-primary-800"><Icon name="check" className="size-4" />{t('selected')} {translate(date)} · {translate(slotTime(selected.startTime))}–{translate(slotTime(selected.endTime))}</p> : null}
              {feedback ? (
                <p role="alert" className="mt-4 text-danger">
                  {translate(feedback)}
                </p>
              ) : null}
              {session.token && session.role !== "Patient" ? (
                <p className="mt-6 text-muted">{t('aPatientAccountIsRequiredToBookAn')}</p>
              ) : (
                <button
                  onClick={reviewBooking}
                  disabled={
                    (!selected && Boolean(session.token)) ||
                    availability.isFetching || Boolean(availability.error) || !patientAppointmentsReady || !date || date < today
                  }
                  className={`${buttonClass} mt-6 w-full`}
                >
                  {translate(session.token ? messages.reviewBooking : messages.signInToBook)}
                </button>
              )}
            </>
          ) : (
            <p className="mt-4 text-muted">{t('newAppointmentsAreCurrentlyDisabledForThisDoctor')}</p>
          )}
        </section>
      </div>
      {booking && booking.sessionId === session.sessionId ? (
        <BookingConfirmationModal
          appointment={booking}
          confirmed={created}
          pending={isLoading}
          error={error}
          onConfirm={confirmBooking}
          onClose={() => {
            if (!isLoading) setBooking(null)
          }}
        />
      ) : null}
    </Page>
  )
}
function DoctorDetails() {
  useTranslation()
  const { id } = useParams()
  return <DoctorDetailsContent key={id} />
}
export default DoctorDetails
