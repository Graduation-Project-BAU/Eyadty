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
    `${doctor.fullName} ${doctor.specialty} ${doctor.departmentName}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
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
    if (!result.error) setFeedback('Doctor booking status updated.')
  }
  async function confirmRetirement() {
    if (!retiring || retirement.isLoading) return
    const result = await retire(retiring.id)
    if (!result.error) {
      if (editing?.id === retiring.id) setEditing(undefined)
      setRetiring(null)
      setFeedback(
        'Doctor account and profile permanently deleted.',
      )
    }
  }
  return (
    <Page
      title="Manage doctors"
      description="Manage medical staff, booking status, and working periods."
      actions={
        <button
          className={buttonClass}
          onClick={() => {
            setEditing(null)
            setFeedback('')
          }}
        >
          <Icon name="plus" className="size-4" />Add doctor
        </button>
      }
    >
      {feedback ? (
        <p role="status" className="mb-5 text-primary-800">
          {feedback}
        </p>
      ) : null}
      {createdEmail ? (
        <div className="mb-6 space-y-3 rounded-control border border-line p-5">
          <p>New doctor email: {createdEmail}</p>
          <button
            className={secondaryClass}
            disabled={confirmation.isLoading}
            onClick={() => sendConfirmation(createdEmail)}
          >
            Send email confirmation code
          </button>
          {confirmation.isSuccess ? (
            <p role="status">
              If eligible, a confirmation code will be sent to the doctor.
            </p>
          ) : null}
          {confirmation.error ? (
            <p role="alert" className="text-danger">
              {getApiError(confirmation.error)}
            </p>
          ) : null}
        </div>
      ) : null}
      {editing !== undefined ? (
        <div ref={editor} className="mb-8 scroll-mt-28">
          <QueryState
            query={departments}
            empty={!departments.currentData?.length}
            emptyMessage="Create a department before adding doctors."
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
            <Link to="/admin/departments" className={secondaryClass}>
              Manage departments
            </Link>
          )}
        </div>
      ) : null}
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="block max-w-xl flex-1">
          <span className="mb-2 block font-semibold">Search doctors</span>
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
        >
          Refresh
        </button>
      </div>
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <label><span className="mb-2 block text-sm font-semibold">Department</span><select value={departmentId} onChange={event => { setDepartmentId(event.target.value); setPage(1) }} className={inputClass}><option value="">All departments</option>{departments.currentData?.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label>
        <label><span className="mb-2 block text-sm font-semibold">Account status</span><select value={accountStatus} onChange={event => { setAccountStatus(event.target.value); setPage(1) }} className={inputClass}><option value="">All accounts</option><option value="active">Active</option><option value="disabled">Disabled</option></select></label>
        <label><span className="mb-2 block text-sm font-semibold">Booking availability</span><select value={availability} onChange={event => { setAvailability(event.target.value); setPage(1) }} className={inputClass}><option value="">All availability</option><option value="available">Available</option><option value="paused">Unavailable</option></select></label>
      </div>
      {query.currentData && !query.error ? <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-muted">{doctors.length} doctors found</p>{search || departmentId || accountStatus || availability ? <button type="button" className={secondaryClass} onClick={() => { setSearch(''); setDepartmentId(''); setAccountStatus(''); setAvailability(''); setPage(1) }}>Clear filters</button> : null}</div> : null}
      {toggling.error ? (
        <p role="alert" className="mb-5 text-danger">
          {getApiError(toggling.error)}
        </p>
      ) : null}
      <QueryState
        query={query}
        empty={!doctors.length}
        emptyMessage="No doctors found."
      />
      <div className="space-y-5">
        {!query.error &&
          doctors.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((doctor) => (
            <article key={doctor.id} className={panelClass}>
              <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">{doctor.fullName}</h2><span className={`clinic-tag ${doctor.isActive ? '' : 'bg-neutral-surface text-neutral-ink'}`}>{doctor.isActive ? 'Active account' : 'Disabled account'}</span></div>
              <p className="mt-2">
                {doctor.specialty} · {doctor.departmentName}
              </p>
              <p className="mt-3 text-sm text-muted">
                Account: {doctor.isActive ? 'Active' : 'Disabled'} · Doctor
                bookings: {doctor.isBookingEnabled ? 'Enabled' : 'Disabled'} ·
                Department bookings:{' '}
                {doctor.departmentBookingEnabled ? 'Enabled' : 'Disabled'}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  className={secondaryClass}
                  onClick={() => setEditing(doctor)}
                >
                  Edit {doctor.fullName}
                </button>
                <Link
                  className={secondaryClass}
                  to={`/admin/doctors/${doctor.id}/working-hours`}
                >
                  Working hours
                </Link>
                <button
                  className={secondaryClass}
                  disabled={
                    !doctor.isActive || toggling.isLoading || query.isFetching
                  }
                  onClick={() => setBooking(doctor)}
                >
                  {doctor.isBookingEnabled
                    ? 'Disable bookings'
                    : 'Enable bookings'}
                </button>
                <button
                  type="button"
                  className={dangerClass}
                  disabled={retirement.isLoading || toggling.isLoading || query.isFetching}
                  onClick={() => {
                    retirement.reset()
                    setFeedback('')
                    setRetiring(doctor)
                  }}
                >
                  Delete doctor account
                </button>
              </div>
              {!doctor.isActive ? <p className="mt-4 text-sm text-muted">To reactivate this doctor’s account, open <Link to="/admin/users" className="font-semibold text-primary-700 underline">Accounts</Link>.</p> : null}
            </article>
          ))}
      </div>
      {!query.error && doctors.length > pageSize ? <Pagination page={currentPage} pageSize={pageSize} totalCount={doctors.length} onChange={setPage} disabled={query.isFetching} /> : null}
      {retiring ? (
        <ConfirmDialog
          title="Delete this doctor account?"
          pending={retirement.isLoading}
          error={retirement.error}
          errorFallback={retirement.error?.status === 403
            ? 'You do not have permission to delete this doctor account.'
            : 'The doctor account could not be deleted. Please try again.'}
          onConfirm={confirmRetirement}
          onClose={() => setRetiring(null)}
          confirmLabel="Delete doctor account"
          confirmClassName={dangerClass}
        >
          <p className="font-semibold">{retiring.fullName}</p>
          <p>
            This permanently deletes the doctor’s sign-in account, profile, and
            working hours. This cannot be undone. Accounts with appointments or
            clinical records cannot be deleted; disable them from Accounts instead.
          </p>
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}
export default AdminDoctors
