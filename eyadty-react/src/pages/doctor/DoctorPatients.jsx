import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useGetDoctorPatientsQuery } from '../../store/api/doctorWorkspaceApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import Pagination from '../../components/common/Pagination'
import Icon from '../../components/common/Icon'
import { formatDate, initials } from '../../utility/clinic'
import { panelClass, inputClass, secondaryClass } from '../../utility/styles'
function DoctorPatients() {
  const query = useGetDoctorPatientsQuery()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('asc')
  const [page, setPage] = useState(1)
  const patients = (query.currentData ?? []).filter((patient) =>
    `${patient.fullName} ${patient.phoneNumber ?? ''} ${patient.id}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  ).sort((a, b) => (sort === 'asc' ? 1 : -1) * a.fullName.localeCompare(b.fullName))
  const pageSize = 12
  const currentPage = Math.min(page, Math.max(1, Math.ceil(patients.length / pageSize)))
  return (
    <Page
      title="My patients"
      description="Find a patient and open their visit history and prescriptions."
      actions={
        <button
          disabled={query.isFetching}
          onClick={query.refetch}
          className={secondaryClass}
        >
          Refresh
        </button>
      }
    >
      <div className="mb-5 grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
      <label className="block">
        <span className="mb-2 block font-semibold">Search patients</span>
        <input
          type="search"
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1) }}
          placeholder="Name, phone, or patient number"
          className={inputClass}
        />
      </label>
      <label><span className="mb-2 block font-semibold">Sort by name</span><select value={sort} onChange={event => { setSort(event.target.value); setPage(1) }} className={inputClass}><option value="asc">A–Z</option><option value="desc">Z–A</option></select></label>
      </div>
      {query.currentData && !query.error ? <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-muted">{patients.length} patients found</p>{search ? <button type="button" className={secondaryClass} onClick={() => { setSearch(''); setPage(1) }}>Clear search</button> : null}</div> : null}
      <QueryState
        query={query}
        empty={!patients.length}
        emptyMessage="No patients found."
      />
      <div className="grid gap-5 md:grid-cols-2">
        {!query.error &&
          patients.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((patient) => (
            <article key={patient.id} className={panelClass}>
              <div className="flex items-center gap-3"><span aria-hidden="true" className="clinic-avatar">{initials(patient.fullName)}</span><div className="min-w-0"><h2 className="break-words text-xl font-semibold">{patient.fullName}</h2><p className="mt-1 text-xs text-muted">Patient #{patient.id}</p></div></div>
              <dl className="mt-5 space-y-3 text-sm"><div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Date of birth</dt><dd>{formatDate(patient.dateOfBirth)}</dd></div><div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Phone</dt><dd>{patient.phoneNumber ? <a className="font-medium text-primary-700 hover:underline" href={`tel:${patient.phoneNumber.replace(/[^\d+]/g, '')}`}>{patient.phoneNumber}</a> : 'Not provided'}</dd></div></dl>
              <Link
                to={`/doctor/patients/${patient.id}`}
                className={`${secondaryClass} mt-5`}
              >
                Open patient record<Icon name="arrow" className="size-4" />
              </Link>
            </article>
          ))}
      </div>
      {!query.error && patients.length > pageSize ? <Pagination page={currentPage} pageSize={pageSize} totalCount={patients.length} onChange={setPage} disabled={query.isFetching} /> : null}
    </Page>
  )
}
export default DoctorPatients
