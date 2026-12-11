import { Link, useSearchParams } from 'react-router-dom'
import { useGetDoctorsQuery } from '../../store/api/doctorsApi'
import QueryState from '../../components/common/QueryState'
import Page from '../../components/common/Page'
import Pagination from '../../components/common/Pagination'
import { bookingEnabled, initials } from '../../utility/clinic'
import { panelClass, inputClass, secondaryClass } from '../../utility/styles'

function Doctors() {
  const query = useGetDoctorsQuery()
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const department = params.get('department') ?? ''
  const availableOnly = params.get('available') === 'true'
  const sort = params.get('sort') === 'name' ? 'name' : 'available'
  const allDoctors = query.currentData ?? []
  const departments = [...new Map(allDoctors.map(doctor => [String(doctor.departmentId), doctor.departmentName])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))
  const doctors = allDoctors.filter(doctor =>
    (!department || String(doctor.departmentId) === department) &&
    (!availableOnly || bookingEnabled(doctor)) &&
    `${doctor.fullName} ${doctor.specialty} ${doctor.departmentName}`.toLowerCase().includes(search.trim().toLowerCase()),
  ).sort((a, b) => (sort === 'available' ? Number(bookingEnabled(b)) - Number(bookingEnabled(a)) : 0) || a.fullName.localeCompare(b.fullName))
  const pageSize = 12
  const requestedPage = Number(params.get('page'))
  const page = Math.min(Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1, Math.max(1, Math.ceil(doctors.length / pageSize)))
  const filtered = Boolean(search || department || availableOnly)
  function change(name, value) {
    setParams(previous => {
      const next = new URLSearchParams(previous)
      if (value) next.set(name, value)
      else next.delete(name)
      if (name !== 'page') next.delete('page')
      return next
    }, { replace: true })
  }
  return (
    <Page
      title="Find a doctor"
      description="Explore our medical team and choose an available appointment."
      actions={
        <button
          className={secondaryClass}
          onClick={query.refetch}
          disabled={query.isFetching}
        >
          Refresh
        </button>
      }
    >
      <div className="grid items-end gap-4 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
      <label className="block">
        <span className="mb-2 block font-semibold">
          Search doctors, specialties, or departments
        </span>
        <input
          type="search"
          value={search}
          onChange={(event) => change('q', event.target.value)}
          className={inputClass}
        />
      </label>
      <label>
        <span className="mb-2 block font-semibold">Department</span>
        <select value={department} onChange={event => change('department', event.target.value)} className={inputClass}>
          <option value="">All departments</option>
          {departments.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <label>
        <span className="mb-2 block font-semibold">Sort by</span>
        <select value={sort} onChange={event => change('sort', event.target.value)} className={inputClass}>
          <option value="available">Available first</option>
          <option value="name">Doctor name</option>
        </select>
      </label>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" checked={availableOnly} onChange={event => change('available', event.target.checked ? 'true' : '')} className="size-4 accent-primary-700" />
          Available for booking only
        </label>
        {filtered ? <button type="button" onClick={() => setParams({}, { replace: true })} className={secondaryClass}>Clear filters</button> : null}
      </div>
      {query.currentData && !query.error ? <p role="status" className="mt-4 text-sm text-muted">{doctors.length} {doctors.length === 1 ? 'doctor' : 'doctors'} found</p> : null}
      <QueryState
        query={query}
        empty={!doctors.length}
        emptyMessage="No doctors match your search."
      />
      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {!query.error &&
          doctors.slice((page - 1) * pageSize, page * pageSize).map((doctor) => (
            <article key={doctor.id} className={panelClass}>
              <span
                aria-hidden="true"
                className="flex size-16 items-center justify-center rounded-full bg-mint text-xl font-semibold text-primary-800"
              >
                {initials(doctor.fullName)}
              </span>
              <h2 className="mt-5 text-xl font-semibold">{doctor.fullName}</h2>
              <p className="mt-2 text-muted">
                {doctor.specialty} · {doctor.departmentName}
              </p>
              {doctor.bio ? (
                <p className="mt-4 break-words text-muted">{doctor.bio}</p>
              ) : null}
              <p className="mt-4 text-sm font-medium">
                {bookingEnabled(doctor)
                  ? 'Available for booking'
                  : 'Booking currently unavailable'}
              </p>
              <Link
                to={`/doctors/${doctor.id}`}
                className={`${secondaryClass} mt-6`}
              >
                View doctor
              </Link>
            </article>
          ))}
      </div>
      {!query.error && doctors.length > pageSize ? <Pagination page={page} pageSize={pageSize} totalCount={doctors.length} onChange={value => change('page', String(value))} disabled={query.isFetching} /> : null}
    </Page>
  )
}
export default Doctors
