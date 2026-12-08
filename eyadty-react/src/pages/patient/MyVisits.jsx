import { useState } from 'react'
import { useGetMyVisitsQuery } from '../../store/api/recordsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import VisitCard from '../../components/visits/VisitCard'
import { inputClass, secondaryClass } from '../../utility/styles'
function MyVisits() {
  const query = useGetMyVisitsQuery()
  const [search, setSearch] = useState('')
  const visits = (query.currentData ?? []).filter((visit) =>
    `${visit.doctorName} ${visit.departmentName} ${visit.diagnosis}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )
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
      <label className="mb-6 block max-w-xl">
        <span className="mb-2 block font-semibold">Search visits</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className={inputClass}
        />
      </label>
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
