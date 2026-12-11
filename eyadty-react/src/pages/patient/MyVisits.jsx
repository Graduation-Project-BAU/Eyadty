import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useGetMyVisitsQuery } from '../../store/api/recordsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import VisitCard from '../../components/visits/VisitCard'
import { inputClass, secondaryClass } from '../../utility/styles'
function MyVisits() {
  const query = useGetMyVisitsQuery()
  const [search, setSearch] = useState('')
  const [doctorId, setDoctorId] = useState('')
  const [status, setStatus] = useState('')
  const doctors = [...new Map((query.currentData ?? []).map(visit => [String(visit.doctorId), visit.doctorName])).entries()].sort((a, b) => a[1].localeCompare(b[1]))
  const { hash } = useLocation()
  const lastOpened = useRef('')
  useEffect(() => {
    if (!/^#visit-[1-9]\d*$/.test(hash) || lastOpened.current === hash || query.isFetching) return
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    target.querySelector('details')?.setAttribute('open', '')
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
    target.focus({ preventScroll: true })
    lastOpened.current = hash
  }, [hash, query.currentData, query.isFetching, search])
  const visits = (query.currentData ?? []).filter((visit) =>
    (!doctorId || String(visit.doctorId) === doctorId) &&
    (!status || Boolean(visit.updatedAt) === (status === 'updated')) &&
    `${visit.doctorName} ${visit.departmentName} ${visit.diagnosis}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  ).sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt))
  return (
    <Page
      title="My visits"
      description="Your visit history and instructions shared with you by your doctor."
      actions={
        <button
          onClick={query.refetch}
          disabled={query.isFetching}
          className={secondaryClass}
        >
          Refresh
        </button>
      }
    >
      <div className="mb-5 grid items-end gap-4 md:grid-cols-[1.5fr_1fr_1fr]">
      <label className="block">
        <span className="mb-2 block font-semibold">Search visits</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Doctor, department, or diagnosis"
          className={inputClass}
        />
      </label>
      <label><span className="mb-2 block font-semibold">Doctor</span><select value={doctorId} onChange={event => setDoctorId(event.target.value)} className={inputClass}><option value="">All doctors</option>{doctors.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label><span className="mb-2 block font-semibold">Record updates</span><select value={status} onChange={event => setStatus(event.target.value)} className={inputClass}><option value="">All visits</option><option value="updated">Corrected notes</option><option value="original">Original notes</option></select></label>
      </div>
      {query.currentData && !query.error ? <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-muted">{visits.length} visits found</p>{search || doctorId || status ? <button type="button" className={secondaryClass} onClick={() => { setSearch(''); setDoctorId(''); setStatus('') }}>Clear filters</button> : null}</div> : null}
      <QueryState
        query={query}
        empty={!visits.length}
        emptyMessage="No visits found."
      />
      <div className="space-y-5">
        {!query.error &&
          visits.map((visit) => <VisitCard key={visit.id} visit={visit} />)}
      </div>
    </Page>
  )
}
export default MyVisits
