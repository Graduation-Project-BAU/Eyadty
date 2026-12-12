import { useSearchParams } from 'react-router-dom'
import { useGetDoctorsQuery } from '../../store/api/doctorsApi'
import QueryState from '../../components/common/QueryState'
import Page from '../../components/common/Page'
import Pagination from '../../components/common/Pagination'
import DoctorCard from '../../components/doctor/DoctorCard'
import DirectoryGrid from '../../components/common/DirectoryGrid'
import { bookingEnabled } from '../../utility/clinic'
import { inputClass, secondaryClass } from '../../utility/styles'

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
  const departmentName = departments.find(([id]) => id === department)?.[1]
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
    }, { replace: true, preventScrollReset: true })
  }
  return (
    <Page
      introClass="directory-intro"
      title="Find a doctor"
      description="Explore our medical team and choose an available appointment."
    >
      <div data-step="1" className="directory-intro grid items-end gap-3 rounded-panel border border-line bg-surface p-4 shadow-panel min-[380px]:grid-cols-2 sm:p-5 lg:grid-cols-[2fr_1fr_1fr]">
        <label className="block min-[380px]:col-span-2 lg:col-span-1">
          <span className="mb-2 block font-semibold">Search doctors, specialties, or departments</span>
          <input
            type="search"
            value={search}
            onChange={event => change('q', event.target.value)}
            data-selected={Boolean(search.trim())}
            className={`${inputClass} directory-filter-control`}
          />
        </label>
        <div>
          <label htmlFor="doctor-department" className="mb-2 block font-semibold">Department</label>
          <select id="doctor-department" value={department} onChange={event => change('department', event.target.value)} data-selected={Boolean(department)} className={`${inputClass} directory-filter-control max-sm:px-2`}>
            <option value="">All departments</option>
            {departments.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="doctor-sort" className="mb-2 block font-semibold">Sort by</label>
          <select id="doctor-sort" value={sort} onChange={event => change('sort', event.target.value)} data-selected={sort === 'name'} className={`${inputClass} directory-filter-control max-sm:px-2`}>
            <option value="available">Available first</option>
            <option value="name">Doctor name</option>
          </select>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <label data-selected={availableOnly} className="directory-filter-control flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-line bg-surface px-3 text-sm font-medium">
          <input type="checkbox" checked={availableOnly} onChange={event => change('available', event.target.checked ? 'true' : '')} className="size-4 accent-primary-700" />
          Available for booking only
        </label>
        <div className="flex flex-wrap gap-2">
          {filtered ? <button type="button" onClick={() => setParams({}, { replace: true, preventScrollReset: true })} className={secondaryClass}>Clear filters</button> : null}
          <button type="button" className={secondaryClass} onClick={query.refetch} disabled={query.isFetching}>Refresh</button>
        </div>
      </div>
      {query.currentData && !query.error ? <p role="status" className="mt-4 text-sm text-muted">{departmentName ? `${departmentName} · ` : ''}{doctors.length} {doctors.length === 1 ? 'doctor' : 'doctors'} found</p> : null}
      <QueryState
        query={query}
        empty={!doctors.length}
        emptyMessage="No doctors match your search."
      />
      {!query.error && doctors.length > 0 && (
        <div className="mt-3">
          <DirectoryGrid>
            {doctors.slice((page - 1) * pageSize, page * pageSize).map(doctor => (
              <li key={doctor.id} className="min-w-0"><DoctorCard doctor={doctor} /></li>
            ))}
          </DirectoryGrid>
        </div>
      )}
      {!query.error && doctors.length > pageSize ? <Pagination page={page} pageSize={pageSize} totalCount={doctors.length} onChange={value => change('page', String(value))} disabled={query.isFetching} /> : null}
    </Page>
  )
}
export default Doctors
