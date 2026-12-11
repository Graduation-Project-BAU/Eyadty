import { Link, useParams } from 'react-router-dom'
import { useGetDepartmentQuery, useGetDepartmentDoctorsQuery } from '../../store/api/departmentsApi'
import { ROUTES } from '../../utility/constants'
import DoctorCard from '../../components/doctor/DoctorCard'
import { bookingEnabled } from '../../utility/clinic'
import { inputClass } from '../../utility/styles'

function DepartmentDoctors() {
  const { id } = useParams()
  const departmentId = Number(id)
  const isValidId = /^\d+$/.test(id) && Number.isInteger(departmentId) && departmentId > 0 && departmentId <= 2147483647
  const departmentQuery = useGetDepartmentQuery(departmentId, { skip: !isValidId })
  const doctorsQuery = useGetDepartmentDoctorsQuery(departmentId, { skip: !isValidId })
  const department = departmentQuery.currentData
  const [search, setSearch] = useState('')
  const [availableOnly, setAvailableOnly] = useState(false)
  const doctors = (doctorsQuery.currentData ?? []).filter(doctor =>
    (!availableOnly || (department?.isBookingEnabled && bookingEnabled(doctor))) &&
    `${doctor.fullName} ${doctor.specialty}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  useEffect(() => { document.title = `${department ? `${department.name} doctors` : 'Department doctors'} | Eyadty` }, [department])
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
            <div className="mt-6 flex flex-wrap items-end gap-4"><label className="block min-w-0 flex-1 sm:max-w-xl"><span className="mb-2 block text-sm font-semibold">Search doctors in this department</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} className={inputClass} placeholder="Doctor name or specialty" /></label><label className="flex min-h-12 items-center gap-3"><input type="checkbox" checked={availableOnly} onChange={event => setAvailableOnly(event.target.checked)} className="size-4" />Available for booking only</label></div>
            {!department.isBookingEnabled ? (
              <p className="mt-5 rounded-control border border-line bg-mint p-4 font-medium">New bookings in this department are currently paused.</p>
            ) : null}
            {doctors.length === 0 ? (
              <p role="status" className="mt-8 rounded-panel border border-line bg-surface p-8 text-muted">{search || availableOnly ? 'No doctors match these filters. Try another name or show all doctors.' : 'No doctors are listed in this department yet.'}</p>
            ) : (
              <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {doctors.map(doctor => (
                    <li key={doctor.id} className="min-w-0">
                      <DoctorCard doctor={{ ...doctor, departmentBookingEnabled: department.isBookingEnabled && doctor.departmentBookingEnabled }} />
                    </li>
                  ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default DepartmentDoctors
import { useEffect, useState } from 'react'
