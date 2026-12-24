import DoctorRating from '../../components/doctor/DoctorRating'
import { messages, t, translate, matchesClinicSearch } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGetDoctorsQuery } from '../../store/api/doctorsApi'
import { useGetDepartmentsQuery } from '../../store/api/departmentsApi'
import {
  useSetDoctorBookingMutation,
  useRetireDoctorMutation,
} from '../../store/api/adminApi'
import { useRequestEmailConfirmationMutation } from '../../store/api/authApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import DoctorForm from '../../components/admin/DoctorForm'
import Pagination from '../../components/common/Pagination'
import Icon from '../../components/common/Icon'
import IconAction from '../../components/common/IconAction'
import { bookingEnabled } from '../../utility/clinic'
import { getApiError } from '../../utility/apiError'
import {
  panelClass,
  inputClass,
  buttonClass,
  secondaryClass,
  dangerClass,
} from '../../utility/styles'
function AdminDoctors() {
  useTranslation()
  const query = useGetDoctorsQuery()
  const departments = useGetDepartmentsQuery()
  const [editing, setEditing] = useState(undefined)
  const [search, setSearch] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [accountStatus, setAccountStatus] = useState('')
  const [availability, setAvailability] = useState('')
  const [page, setPage] = useState(1)
  const editor = useRef(null)
  const [retiring, setRetiring] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [createdEmail, setCreatedEmail] = useState('')
  const [toggle, toggling] = useSetDoctorBookingMutation()
  const [retire, retirement] = useRetireDoctorMutation()
  const [sendConfirmation, confirmation] = useRequestEmailConfirmationMutation()
  const doctors = (query.currentData ?? []).filter((doctor) =>
    (!departmentId || String(doctor.departmentId) === departmentId) &&
    (!accountStatus || doctor.isActive === (accountStatus === 'active')) &&
    (!availability || bookingEnabled(doctor) === (availability === 'available')) &&
    matchesClinicSearch(search, doctor.fullName, doctor.specialty, doctor.departmentName),
  ).sort((a, b) => a.fullName.localeCompare(b.fullName))
  const pageSize = 8
  const currentPage = Math.min(page, Math.max(1, Math.ceil(doctors.length / pageSize)))
  useEffect(() => {
    if (editing === undefined) return
    editor.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    editor.current?.querySelector('input')?.focus({ preventScroll: true })
  }, [editing, departments.currentData])
  async function setBooking(doctor) {
    if (toggling.isLoading) return
    setFeedback('')
    const result = await toggle({
      id: doctor.id,
      isBookingEnabled: !doctor.isBookingEnabled,
    })
    if (!result.error) setFeedback(messages.doctorBookingStatusUpdated)
  }
  async function confirmRetirement() {
    if (!retiring || retirement.isLoading) return
    const result = await retire(retiring.id)
    if (!result.error) {
      if (editing?.id === retiring.id) setEditing(undefined)
      setRetiring(null)
      setFeedback(
        messages.doctorAccountAndProfilePermanentlyDeleted,
      )
    }
  }
  return (
    <Page
      title={t('manageDoctors')}
      description={t('manageMedicalStaffBookingStatusAndWorkingPeriods')}
      actions={
        <button
          className={buttonClass}
          onClick={() => {
            setEditing(null)
            setFeedback('')
          }}
        >
          <Icon name="plus" className="size-4" />{t('addDoctor')}</button>
      }
    >
      {feedback ? (
        <p role="status" className="mb-5 text-primary-800">
          {translate(feedback)}
        </p>
      ) : null}
      {createdEmail ? (
        <div className="mb-6 space-y-3 rounded-control border border-line p-5">
          <p>{t('newDoctorEmail')} {translate(createdEmail)}</p>
          <button
            className={secondaryClass}
            disabled={confirmation.isLoading}
            onClick={() => sendConfirmation(createdEmail)}
          >{t('sendEmailConfirmationCode')}</button>
          {confirmation.isSuccess ? (
            <p role="status">{t('ifEligibleAConfirmationCodeWillBeSent')}</p>
          ) : null}
          {confirmation.error ? (
            <p role="alert" className="text-danger">
              {translate(getApiError(confirmation.error))}
            </p>
          ) : null}
        </div>
      ) : null}
      {editing !== undefined ? (
        <div ref={editor} className="mb-8 scroll-mt-28">
          <QueryState
            query={departments}
            empty={!departments.currentData?.length}
            emptyMessage={t('createADepartmentBeforeAddingDoctors')}
          />
          {departments.currentData?.length && !departments.error ? (
            <DoctorForm
              key={editing?.id ?? 'new'}
              doctor={editing}
              departments={departments.currentData}
              onClose={() => setEditing(undefined)}
              onSaved={(result) => {
                setEditing(undefined)
                setFeedback(result.message)
                setCreatedEmail(result.email ?? '')
                confirmation.reset()
              }}
            />
          ) : (
            <Link to="/admin/departments" className={secondaryClass}>{t('manageDepartments')}</Link>
          )}
        </div>
      ) : null}
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="block max-w-xl flex-1">
          <span className="mb-2 block font-semibold">{t('searchDoctors')}</span>
          <input
            type="search"
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1) }}
            className={inputClass}
          />
        </label>
        <button
          className={secondaryClass}
          disabled={query.isFetching}
          onClick={query.refetch}
        >{t('refresh')}</button>
      </div>
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <label><span className="mb-2 block text-sm font-semibold">{t('department')}</span><select value={departmentId} onChange={event => { setDepartmentId(event.target.value); setPage(1) }} className={inputClass}><option value="">{t('allDepartments')}</option>{departments.currentData?.map(department => <option key={department.id} value={department.id}>{translate(department.name)}</option>)}</select></label>
        <label><span className="mb-2 block text-sm font-semibold">{t('accountStatus')}</span><select value={accountStatus} onChange={event => { setAccountStatus(event.target.value); setPage(1) }} className={inputClass}><option value="">{t('allAccounts')}</option><option value="active">{t('active')}</option><option value="disabled">{t('disabled')}</option></select></label>
        <label><span className="mb-2 block text-sm font-semibold">{t('bookingAvailability')}</span><select value={availability} onChange={event => { setAvailability(event.target.value); setPage(1) }} className={inputClass}><option value="">{t('allAvailability')}</option><option value="available">{t('available')}</option><option value="paused">{t('unavailable')}</option></select></label>
      </div>
      {query.currentData && !query.error ? <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-muted">{translate(doctors.length)} {t('doctorsFound')}</p>{search || departmentId || accountStatus || availability ? <button type="button" className={secondaryClass} onClick={() => { setSearch(''); setDepartmentId(''); setAccountStatus(''); setAvailability(''); setPage(1) }}>{t('clearFilters')}</button> : null}</div> : null}
      {toggling.error ? (
        <p role="alert" className="mb-5 text-danger">
          {translate(getApiError(toggling.error))}
        </p>
      ) : null}
      <QueryState
        query={query}
        empty={!doctors.length}
        emptyMessage={t('noDoctorsFound')}
      />
      <div className="space-y-5">
        {!query.error &&
          doctors.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((doctor) => (
            <article key={doctor.id} className={panelClass}>
              <DoctorRating doctorId={doctor.id} /><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">{translate(doctor.fullName)}</h2><span className={`clinic-tag ${doctor.isActive ? '' : 'bg-neutral-surface text-neutral-ink'}`}>{translate(doctor.isActive ? messages.activeAccount : messages.disabledAccount)}</span></div>
              <p className="mt-2">
                {translate(doctor.specialty)} · {translate(doctor.departmentName)}
              </p>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                <span>{t('account3')}{' '}{translate(doctor.isActive ? messages.active : messages.disabled)}</span>
                <span>{t('doctorBookings').replace(/^[\s·]+/, '')}{' '}{translate(doctor.isBookingEnabled ? messages.enabled : messages.disabled)}</span>
                <span>{t('departmentBookings').replace(/^[\s·]+/, '')}{' '}{translate(doctor.departmentBookingEnabled ? messages.enabled : messages.disabled)}</span>
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <IconAction
                  icon="edit"
                  label={t('editDoctorAction')}
                  accessibleLabel={`${t('editDoctorAction')}: ${translate(doctor.fullName)}`}
                  onClick={() => setEditing(doctor)}
                />
                <IconAction
                  icon="clock"
                  label={t('workingHours')}
                  accessibleLabel={`${t('workingHours')}: ${translate(doctor.fullName)}`}
                  to={`/admin/doctors/${doctor.id}/working-hours`}
                />
                <IconAction
                  icon={doctor.isBookingEnabled ? 'pause' : 'play'}
                  label={translate(doctor.isBookingEnabled ? messages.disableBookings : messages.enableBookings)}
                  accessibleLabel={`${translate(doctor.isBookingEnabled ? messages.disableBookings : messages.enableBookings)}: ${translate(doctor.fullName)}`}
                  disabled={
                    !doctor.isActive || toggling.isLoading || query.isFetching
                  }
                  onClick={() => setBooking(doctor)}
                />
                <IconAction
                  icon="trash"
                  label={t('deleteDoctorAccount')}
                  accessibleLabel={`${t('deleteDoctorAccount')}: ${translate(doctor.fullName)}`}
                  danger
                  disabled={retirement.isLoading || toggling.isLoading || query.isFetching}
                  onClick={() => {
                    retirement.reset()
                    setFeedback('')
                    setRetiring(doctor)
                  }}
                />
              </div>
              {!doctor.isActive ? <p className="mt-4 text-sm text-muted">{t('toReactivateThisDoctorsAccountOpen')} <Link to="/admin/users" className="font-semibold text-primary-700 underline">{t('accounts')}</Link>.</p> : null}
            </article>
          ))}
      </div>
      {!query.error && doctors.length > pageSize ? <Pagination page={currentPage} pageSize={pageSize} totalCount={doctors.length} onChange={setPage} disabled={query.isFetching} /> : null}
      {retiring ? (
        <ConfirmDialog
          title={t('deleteThisDoctorAccount')}
          pending={retirement.isLoading}
          error={retirement.error}
          errorFallback={translate(retirement.error?.status === 403
            ? messages.youDoNotHavePermissionToDeleteThis
            : messages.theDoctorAccountCouldNotBeDeletedPlease)}
          onConfirm={confirmRetirement}
          onClose={() => setRetiring(null)}
          confirmLabel={t('deleteDoctorAccount')}
          confirmClassName={dangerClass}
        >
          <p className="font-semibold">{translate(retiring.fullName)}</p>
          <p>{t('thisPermanentlyDeletesTheDoctorsSignInAccount')}</p>
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}
export default AdminDoctors
