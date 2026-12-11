import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useGetMyPrescriptionsQuery } from '../../store/api/recordsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import PrescriptionCard from '../../components/prescriptions/PrescriptionCard'
import Pagination from '../../components/common/Pagination'
import { inputClass, secondaryClass } from '../../utility/styles'
function MyPrescriptions() {
  const query = useGetMyPrescriptionsQuery()
  const [params] = useSearchParams()
  const visitId = params.get('visitId')
  const [search, setSearch] = useState('')
  const [doctorId, setDoctorId] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const doctors = [...new Map((query.currentData ?? []).map(item => [String(item.doctorId), item.doctorName])).entries()].sort((a, b) => a[1].localeCompare(b[1]))
  const prescriptions = (query.currentData ?? []).filter(
    (item) =>
      (!visitId || String(item.visitId) === visitId) &&
      (!doctorId || String(item.doctorId) === doctorId) &&
      `${item.doctorName} ${item.departmentName} ${item.items.map((medication) => medication.medicationName).join(' ')}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  ).sort((a, b) => sort === 'newest' ? new Date(b.issuedAt) - new Date(a.issuedAt) : new Date(a.issuedAt) - new Date(b.issuedAt))
  const pageSize = 8
  const currentPage = Math.min(page, Math.max(1, Math.ceil(prescriptions.length / pageSize)))
  return (
    <Page
      title="My prescriptions"
      description={
        visitId
          ? `Prescriptions for visit #${visitId}.`
          : 'Prescriptions issued by your doctors, with medication instructions.'
      }
      actions={
        <button
          className={secondaryClass}
          disabled={query.isFetching}
          onClick={query.refetch}
        >
          Refresh
        </button>
      }
    >
      {visitId ? (
        <Link
          to="/my-prescriptions"
          className="mb-5 inline-block font-semibold text-primary-800 underline"
        >
          Show all prescriptions
        </Link>
      ) : null}
      <div className="mb-5 grid items-end gap-4 md:grid-cols-[1.5fr_1fr_1fr]">
      <label className="block">
        <span className="mb-2 block font-semibold">Search prescriptions</span>
        <input
          type="search"
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1) }}
          placeholder="Medication, doctor, or department"
          className={inputClass}
        />
      </label>
      <label><span className="mb-2 block font-semibold">Doctor</span><select value={doctorId} onChange={event => { setDoctorId(event.target.value); setPage(1) }} className={inputClass}><option value="">All doctors</option>{doctors.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label><span className="mb-2 block font-semibold">Sort by date</span><select value={sort} onChange={event => { setSort(event.target.value); setPage(1) }} className={inputClass}><option value="newest">Latest first</option><option value="oldest">Earliest first</option></select></label>
      </div>
      {query.currentData && !query.error ? <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-muted">{prescriptions.length} prescriptions found</p>{search || doctorId ? <button type="button" onClick={() => { setSearch(''); setDoctorId(''); setPage(1) }} className={secondaryClass}>Clear filters</button> : null}</div> : null}
      <QueryState
        query={query}
        empty={!prescriptions.length}
        emptyMessage="No prescriptions found."
      />
      <div className="space-y-5">
        {!query.error &&
          prescriptions.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((prescription) => (
            <PrescriptionCard
              key={prescription.id}
              prescription={prescription}
            />
          ))}
      </div>
      {!query.error && prescriptions.length > pageSize ? <Pagination page={currentPage} pageSize={pageSize} totalCount={prescriptions.length} onChange={setPage} disabled={query.isFetching} /> : null}
    </Page>
  )
}
export default MyPrescriptions
