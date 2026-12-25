import DateInput from '../../components/common/DateInput'
import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  useGetDoctorAppointmentsQuery,
  useStartVisitMutation,
  useLazyGetDoctorPatientVisitsQuery,
} from '../../store/api/doctorWorkspaceApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import StatusBadge from '../../components/common/StatusBadge'
import Pagination from '../../components/common/Pagination'
import { clinicDateKey, clinicToday, formatDate, formatTime, formatDateTime } from '../../utility/clinic'
import Icon from '../../components/common/Icon'
import { getApiError } from '../../utility/apiError'
import {
  panelClass,
  inputClass,
  buttonClass,
  secondaryClass,
} from '../../utility/styles'
function DoctorAppointments() {
  useTranslation()
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [date, setDate] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const query = useGetDoctorAppointmentsQuery(filter)
  const [startVisit, { isLoading, error }] = useStartVisitMutation()
  const [loadVisits, { isFetching: opening }] = useLazyGetDoctorPatientVisitsQuery()
  const [openingId, setOpeningId] = useState(null)
  const [openError, setOpenError] = useState('')
  const pending = isLoading || opening
  const navigate = useNavigate()
  async function start(appointment) {
    if (pending) return
    setOpeningId(appointment.id)
    setOpenError('')
    const result = await startVisit(appointment.id)
    if (!result.error)
      navigate(
        `/doctor/patients/${appointment.patientId}/visits/${result.data.id}`,
      )
  }
  async function openVisit(appointment) {
    if (pending) return
    setOpeningId(appointment.id)
    setOpenError('')
    const result = await loadVisits(appointment.patientId, false)
    if (result.error) { setOpenError(getApiError(result.error)); return }
    const visit = result.data?.find(item => item.appointmentId === appointment.id)
    if (!visit) { setOpenError(messages.theVisitCouldNotBeFoundRefreshThe); return }
    navigate(`/doctor/patients/${appointment.patientId}/visits/${visit.id}`)
  }
  const appointments = (query.currentData ?? []).filter(appointment =>
    (!date || clinicDateKey(appointment.startsAt) === date) &&
    (!status || appointment.status === status) &&
    `${appointment.patientName} ${appointment.id}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const pageSize = 10
  const currentPage = Math.min(page, Math.max(1, Math.ceil(appointments.length / pageSize)))
  const filtered = Boolean(filter || search || date || status)
  function clearFilters() {
    setFilter(''); setSearch(''); setDate(''); setStatus(''); setPage(1)
  }
  return (
    <Page
      title={t('myClinicAppointments')}
      description={t('startABookedVisitOrOpenThePatients')}
      actions={
        <button
          className={secondaryClass}
          disabled={query.isFetching}
          onClick={query.refetch}
        >{t('refresh')}</button>
      }
    >
      <div className="mb-5 grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <label className="block">
        <span className="mb-2 block font-semibold">{t('filterAppointments')}</span>
        <select
          value={filter}
          onChange={(event) => { setFilter(event.target.value); setPage(1) }}
          className={inputClass}
        >
          <option value="">{t('allAppointments')}</option>
          <option value="upcoming">{t('upcoming')}</option>
          <option value="past">{t('past')}</option>
          <option value="cancelled">{t('cancelled')}</option>
        </select>
      </label>
      <label>
        <span className="mb-2 block font-semibold">{t('searchPatient')}</span>
        <input type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} placeholder={t('patientNameOrAppointmentNumber')} className={inputClass} />
      </label>
      <label>
        <span className="mb-2 block font-semibold">{t('appointmentDate')}</span>
        <DateInput value={date} onChange={event => { setDate(event.target.value); setPage(1) }} className={inputClass} />
      </label>
      <label>
        <span className="mb-2 block font-semibold">{t('visitStatus')}</span>
        <select value={status} onChange={event => { setStatus(event.target.value); setPage(1) }} className={inputClass}>
          <option value="">{t('allStatuses')}</option>
          <option value="Booked">{t('booked')}</option>
          <option value="InProgress">{t('inProgress')}</option>
          <option value="Ended">{t('appointmentEnded')}</option>
          <option value="Completed">{t('completed')}</option>
          <option value="Cancelled">{t('cancelled')}</option>
        </select>
      </label>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button type="button" className={secondaryClass} onClick={() => { clearFilters(); setDate(clinicToday()) }}>{t('todaysAppointments')}</button>
        {filtered ? <button type="button" className={secondaryClass} onClick={clearFilters}>{t('clearFilters')}</button> : null}
        {query.currentData && !query.error ? <p role="status" className="text-sm text-muted">{translate(appointments.length)} {t('appointmentsFoundClinicTimeAsiaAmman')}</p> : null}
      </div>
      {error || openError ? (
        <p role="alert" className="mb-5 text-danger">
          {translate(openError || getApiError(error))}
        </p>
      ) : null}
      <QueryState
        query={query}
        empty={!appointments.length}
        emptyMessage={t('noAppointmentsFound')}
      />
      <div className="space-y-5">
        {!query.error &&
          appointments.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((appointment) => (
            <article key={appointment.id} className={panelClass}>
              <div className="flex flex-wrap justify-between gap-4">
                <h2 className="text-xl font-semibold">
                  {translate(appointment.patientName)}
                </h2>
                <StatusBadge status={appointment.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm"><p className="flex items-center gap-2"><Icon name="calendar" className="size-4 text-primary-700" />{translate(formatDate(appointment.startsAt))}</p><p className="flex items-center gap-2"><Icon name="clock" className="size-4 text-primary-700" />{translate(formatTime(appointment.startsAt))}–{translate(formatTime(appointment.endsAt))}</p><p className="text-muted">{t('appointment')}{translate(appointment.id)}</p></div>
              {appointment.cancelledAt ? (
                <p className="mt-2 text-muted">{t('cancelled')}{translate(formatDateTime(appointment.cancelledAt))}
                </p>
              ) : null}
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to={`/doctor/patients/${appointment.patientId}`}
                  className={secondaryClass}
                >{t('patientRecord')}</Link>
                {(appointment.status === "Booked" || appointment.status === "Ended") ? (
                  <button
                    disabled={pending}
                    className={buttonClass}
                    onClick={() => start(appointment)}
                  >
                    {translate(isLoading && openingId === appointment.id ? messages.starting : messages.startVisit)}
                  </button>
                ) : null}
                {appointment.status === "InProgress" || appointment.status === "Completed" ? <button type="button" disabled={pending} className={appointment.status === "InProgress" ? buttonClass : secondaryClass} onClick={() => openVisit(appointment)}>{translate(opening && openingId === appointment.id ? messages.opening : appointment.status === "InProgress" ? messages.continueVisit : messages.viewVisit)}<Icon name="arrow" className="size-4" /></button> : null}
              </div>
            </article>
          ))}
      </div>
      {!query.error && appointments.length > pageSize ? <Pagination page={currentPage} pageSize={pageSize} totalCount={appointments.length} onChange={setPage} disabled={query.isFetching} /> : null}
    </Page>
  )
}
export default DoctorAppointments
