import { matchesClinicSearch, messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useGetMyAppointmentsQuery,
  useCancelAppointmentMutation,
} from '../../store/api/appointmentsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import AppointmentCard from '../../components/appointments/AppointmentCard'
import CancelAppointmentModal from '../../components/appointments/CancelAppointmentModal'
import { secondaryClass, inputClass } from '../../utility/styles'
import Pagination from '../../components/common/Pagination'
import useNow from '../../hooks/useNow'
function MyAppointments() {
  useTranslation()
  const now = useNow()
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const query = useGetMyAppointmentsQuery(filter, { pollingInterval: 30000, skipPollingIfUnfocused: true })
  const [selected, setSelected] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [cancel, { isLoading, error, reset }] = useCancelAppointmentMutation()
  async function confirm() {
    if (isLoading) return
    const result = await cancel(selected.id)
    if (!result.error) {
      setSelected(null)
      setFeedback(messages.yourAppointmentWasCancelled)
    }
  }
  const appointments = (query.currentData ?? []).filter(appointment =>
    matchesClinicSearch(search, appointment.doctorName, appointment.specialty, appointment.departmentName, appointment.id),
  ).sort((a, b) => sort === 'oldest' ? new Date(a.startsAt) - new Date(b.startsAt) : new Date(b.startsAt) - new Date(a.startsAt))
  const pageSize = 10
  const currentPage = Math.min(page, Math.max(1, Math.ceil(appointments.length / pageSize)))
  return (
    <Page
      title={t('myAppointments')}
      description={t('yourSavedAppointmentsShownInClinicTimeAsia')}
      actions={
        <Link className={secondaryClass} to="/doctors">{t('findADoctor')}</Link>
      }
    >
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="block">
          <span className="mb-2 block font-semibold">{t('filterAppointments')}</span>
          <select
            value={filter}
            onChange={(event) => { setFilter(event.target.value); setSort(event.target.value === 'upcoming' ? 'oldest' : 'newest'); setPage(1) }}
            className={inputClass}
          >
            <option value="">{t('allAppointments')}</option>
            <option value="upcoming">{t('upcoming')}</option>
            <option value="past">{t('past')}</option>
            <option value="cancelled">{t('cancelled')}</option>
          </select>
        </label>
        <label className="block min-w-0 flex-1 sm:min-w-64">
          <span className="mb-2 block font-semibold">{t('searchAppointments')}</span>
          <input type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} placeholder={t('doctorDepartmentOrAppointmentNumber')} className={inputClass} />
        </label>
        <label>
          <span className="mb-2 block font-semibold">{t('sortByDate')}</span>
          <select value={sort} onChange={event => { setSort(event.target.value); setPage(1) }} className={inputClass}>
            <option value="newest">{t('latestFirst')}</option>
            <option value="oldest">{t('earliestFirst')}</option>
          </select>
        </label>
        <button
          className={secondaryClass}
          disabled={query.isFetching}
          onClick={query.refetch}
        >{t('refresh')}</button>
      </div>
      {query.currentData && !query.error ? <p role="status" className="mb-5 text-sm text-muted">{translate(appointments.length)} {t('appointmentsFound')}</p> : null}
      <p className="mb-5 text-sm leading-relaxed text-muted">{t('calendarDownloadsAreACopyOfYourAppointment')}</p>
      {search || filter ? <button type="button" className={`${secondaryClass} mb-5`} onClick={() => { setSearch(''); setFilter(''); setPage(1) }}>{t('clearFilters')}</button> : null}
      {feedback ? (
        <p role="status" className="mb-6 text-primary-800">
          {translate(feedback)}
        </p>
      ) : null}
      <QueryState
        query={query}
        empty={!appointments.length}
        emptyMessage={t('noAppointmentsFoundForThisFilter')}
      />
      <div className="space-y-5">
        {!query.error &&
          appointments.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              now={now}
              onCancel={(value) => {
                reset()
                setSelected(value)
                setFeedback('')
              }}
            />
          ))}
      </div>
      {!query.error && appointments.length > pageSize ? <Pagination page={currentPage} pageSize={pageSize} totalCount={appointments.length} onChange={setPage} disabled={query.isFetching} /> : null}
      {selected ? (
        <CancelAppointmentModal
          appointment={selected}
          pending={isLoading}
          error={error}
          onClose={() => {
            if (!isLoading) setSelected(null)
          }}
          onConfirm={confirm}
        />
      ) : null}
    </Page>
  )
}
export default MyAppointments
