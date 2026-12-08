import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useGetMyPrescriptionsQuery } from '../../store/api/recordsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import PrescriptionCard from '../../components/prescriptions/PrescriptionCard'
import { inputClass, secondaryClass } from '../../utility/styles'
function MyPrescriptions() {
  const query = useGetMyPrescriptionsQuery()
  const [params] = useSearchParams()
  const visitId = params.get('visitId')
  const [search, setSearch] = useState('')
  const prescriptions = (query.currentData ?? []).filter(
    (item) =>
      (!visitId || String(item.visitId) === visitId) &&
      `${item.doctorName} ${item.departmentName} ${item.items.map((medication) => medication.medicationName).join(' ')}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  )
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
      <label className="mb-6 block max-w-xl">
        <span className="mb-2 block font-semibold">Search prescriptions</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className={inputClass}
        />
      </label>
      <QueryState
        query={query}
        empty={!prescriptions.length}
        emptyMessage="No prescriptions found."
      />
      <div className="space-y-5">
        {!query.error &&
          prescriptions.map((prescription) => (
            <PrescriptionCard
              key={prescription.id}
              prescription={prescription}
            />
          ))}
      </div>
    </Page>
  )
}
export default MyPrescriptions
