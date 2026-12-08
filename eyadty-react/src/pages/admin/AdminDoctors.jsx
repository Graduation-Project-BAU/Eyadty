import { useState } from 'react'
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
import { getApiError } from '../../utility/apiError'
import {
  panelClass,
  inputClass,
  buttonClass,
  secondaryClass,
} from '../../utility/styles'
function AdminDoctors() {
  const query = useGetDoctorsQuery()
  const departments = useGetDepartmentsQuery()
  const [editing, setEditing] = useState(undefined)
  const [search, setSearch] = useState('')
  const [retiring, setRetiring] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [createdEmail, setCreatedEmail] = useState('')
  const [toggle, toggling] = useSetDoctorBookingMutation()
  const [retire, retirement] = useRetireDoctorMutation()
  const [sendConfirmation, confirmation] = useRequestEmailConfirmationMutation()
  const doctors = (query.currentData ?? []).filter((doctor) =>
    `${doctor.fullName} ${doctor.specialty} ${doctor.departmentName}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )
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
    if (retirement.isLoading) return
    const result = await retire(retiring.id)
    if (!result.error) {
      setRetiring(null)
      setFeedback(
        'Doctor account and new bookings disabled. Existing records were preserved.',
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
          Add doctor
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
        <div className="mb-8">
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
            onChange={(event) => setSearch(event.target.value)}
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
          doctors.map((doctor) => (
            <article key={doctor.id} className={panelClass}>
              <h2 className="text-xl font-semibold">{doctor.fullName}</h2>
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
                  className={secondaryClass}
                  disabled={!doctor.isActive}
                  onClick={() => {
                    retirement.reset()
                    setRetiring(doctor)
                  }}
                >
                  Disable doctor
                </button>
              </div>
            </article>
          ))}
      </div>
      {retiring ? (
        <ConfirmDialog
          title="Disable this doctor?"
          pending={retirement.isLoading}
          error={retirement.error}
          onConfirm={confirmRetirement}
          onClose={() => setRetiring(null)}
          confirmLabel="Disable doctor"
        >
          <p>{retiring.fullName}</p>
          <p>
            This disables the doctor account and new bookings. Existing
            appointments and clinical history remain saved.
          </p>
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}
export default AdminDoctors
