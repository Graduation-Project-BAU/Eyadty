import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  useGetDoctorHoursQuery,
  useGetAvailabilityQuery,
} from '../../store/api/doctorsApi'
import { useGetMyAppointmentsQuery } from '../../store/api/appointmentsApi'
import QueryState from '../common/QueryState'
import { clinicToday, formatDateTime } from '../../utility/clinic'
import { translate } from '../../i18n/index.js'
import { inputClass, secondaryClass } from '../../utility/styles'
import useNow from '../../hooks/useNow'

function NextAppointment() {
  const { t } = useTranslation()
  const query = useGetMyAppointmentsQuery('upcoming', {
    refetchOnMountOrArgChange: true,
  })
  const now = useNow()
  const next = query.currentData
    ?.filter(
      (item) => !item.cancelledAt && item.status !== 'Completed' && new Date(item.startsAt).getTime() > now,
    )
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0]
  if (!query.currentData || query.error) return <QueryState query={query} />
  return (
    <p className="my-3">
      {next
        ? `${translate(next.doctorName)} · ${formatDateTime(next.startsAt)}`
        : t('assistantNoAppointment')}
    </p>
  )
}

export function AssistantAppointment() {
  const { t } = useTranslation()
  const session = useSelector((state) => state.auth)
  return session.token && session.role === 'Patient' ? (
    <NextAppointment key={session.sessionId} />
  ) : (
    <p className="my-3">
      {t('assistantPatientLogin')}{' '}
      <Link to="/login" className="underline">
        {t('login')}
      </Link>
    </p>
  )
}

export default function AssistantData({ doctor, intent, initialDate }) {
  const { t, i18n } = useTranslation()
  const [date, setDate] = useState(initialDate || clinicToday())
  const hours = useGetDoctorHoursQuery(doctor.id, { skip: intent !== 'hours' })
  const slots = useGetAvailabilityQuery(
    { id: doctor.id, date },
    {
      skip: intent !== 'availability' || !date,
      refetchOnMountOrArgChange: true,
    },
  )
  const query = intent === 'hours' ? hours : slots
  if (intent !== 'hours' && intent !== 'availability')
    return (
      <Link className={secondaryClass} to={`/doctors/${doctor.id}`}>
        {t('assistantOpenDoctor')}
      </Link>
    )
  const weekday = (day) =>
    new Intl.DateTimeFormat(i18n.language, {
      weekday: 'long',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2026, 0, 4 + day)))
  return (
    <div className="mt-3 space-y-3">
      <p className="font-semibold">{translate(doctor.name)}</p>
      {intent === 'availability' ? (
        <label className="block">
          {t('assistantDate')}
          <input
            className={inputClass}
            type="date"
            value={date}
            min={clinicToday()}
            max="9999-12-30"
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
      ) : null}
      <p className="text-xs text-muted">{t('assistantAmman')}</p>
      <QueryState
        query={query}
        empty={query.currentData?.length === 0}
        emptyMessage={t('assistantNoTimes')}
      />
      {!query.error ? (
        <ul className="max-h-48 space-y-1 overflow-auto" dir="auto">
          {query.currentData?.map((period, index) => (
            <li key={index}>
              {intent === 'hours' ? weekday(period.dayOfWeek) + ': ' : ''}
              <bdi>
                {(period.startTime || '').slice(0, 5)}–
                {(period.endTime || '').slice(0, 5)}
              </bdi>
            </li>
          ))}
        </ul>
      ) : null}
      <Link className={secondaryClass} to={`/doctors/${doctor.id}`}>
        {t('assistantOpenDoctor')}
      </Link>
    </div>
  )
}
