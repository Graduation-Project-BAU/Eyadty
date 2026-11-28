import { Link, useParams } from 'react-router-dom'
import { useGetDepartmentQuery, useGetDepartmentDoctorsQuery } from '../../store/api/departmentsApi'
import { ROUTES } from '../../utility/constants'

function DepartmentDoctors() {
  const { id } = useParams()
  const departmentId = Number(id)
  const isValidId = /^\d+$/.test(id) && Number.isInteger(departmentId) && departmentId > 0 && departmentId <= 2147483647
  const departmentQuery = useGetDepartmentQuery(departmentId, { skip: !isValidId })
  const doctorsQuery = useGetDepartmentDoctorsQuery(departmentId, { skip: !isValidId })
  const department = departmentQuery.currentData
  const doctors = doctorsQuery.currentData ?? []
  const notFound = !isValidId || departmentQuery.error?.status === 404 || doctorsQuery.error?.status === 404
  const hasError = departmentQuery.isError || doctorsQuery.isError
  const isFetching = departmentQuery.isFetching || doctorsQuery.isFetching
  const isLoading = !hasError && (!department || !doctorsQuery.currentData)

  function retry() {
    departmentQuery.refetch()
    doctorsQuery.refetch()
  }

  return (
    <section aria-labelledby="department-doctors-heading">
      <Link to={ROUTES.DEPARTMENTS} className="mb-6 inline-flex min-h-11 items-center rounded-control font-semibold text-primary-800 underline-offset-4 hover:underline">
        ← Back to Departments
      </Link>
      <h1 id="department-doctors-heading" className="break-words">
        {notFound ? 'Department not found' : department ? `${department.name} doctors` : 'Department doctors'}
      </h1>
      <div className="mt-6" aria-busy={isFetching}>
        {notFound ? (
          <p role="status" className="text-muted">This department could not be found. Explore our other departments.</p>
        ) : hasError ? (
          <div role="alert" className="rounded-panel border border-line bg-surface p-8">
            <h2 className="text-xl">Doctors are temporarily unavailable</h2>
            <p className="mt-2 text-muted">We couldn’t load this department’s doctors. Please try again.</p>
            <button type="button" onClick={retry} disabled={isFetching} className="mt-5 min-h-11 rounded-control bg-primary-700 px-5 py-2 font-semibold text-white hover:bg-primary-800 disabled:cursor-wait disabled:opacity-60">
              {isFetching ? 'Trying again…' : 'Try Again'}
            </button>
          </div>
        ) : isLoading ? (
          <p role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">Loading doctors…</p>
        ) : (
          <>
            {department.description ? <p className="max-w-2xl break-words text-lg text-muted">{department.description}</p> : null}
            {!department.isBookingEnabled ? (
              <p className="mt-5 rounded-control border border-line bg-mint p-4 font-medium">New bookings in this department are currently paused.</p>
            ) : null}
            {doctors.length === 0 ? (
              <p role="status" className="mt-8 rounded-panel border border-line bg-surface p-8 text-muted">No doctors are listed in this department yet.</p>
            ) : (
              <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {doctors.map(doctor => {
                  const bookingEnabled = department.isBookingEnabled && doctor.departmentBookingEnabled && doctor.isBookingEnabled && doctor.isActive
                  return (
                    <li key={doctor.id} className="min-w-0">
                      <article className="flex h-full flex-col rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
                        <div aria-hidden="true" className="mb-6 flex size-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
                          </svg>
                        </div>
                        <h2 className="text-xl break-words">{doctor.fullName}</h2>
                        <p className="mt-2 font-medium break-words text-primary-800">{doctor.specialty}</p>
                        {doctor.bio ? <p className="mt-4 break-words text-muted">{doctor.bio}</p> : null}
                        <div className="mt-auto pt-6">
                          <p className="border-t border-line pt-4 text-sm font-medium text-muted">
                            {bookingEnabled ? 'Booking enabled · Check available times when booking.' : 'Currently unavailable for new bookings.'}
                          </p>
                        </div>
                      </article>
                    </li>
                  )
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default DepartmentDoctors
