import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useGetDoctorPatientsQuery } from '../../store/api/doctorWorkspaceApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import { panelClass, inputClass, secondaryClass } from '../../utility/styles'
function DoctorPatients() {
  const query = useGetDoctorPatientsQuery()
  const [search, setSearch] = useState('')
  const patients = (query.currentData ?? []).filter((patient) =>
    `${patient.fullName} ${patient.phoneNumber ?? ''}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )
  return (
    <Page
      title="My patients"
      description="Patients linked to your appointments. Access is checked by the API."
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
      <label className="mb-6 block max-w-xl">
        <span className="mb-2 block font-semibold">Search patients</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className={inputClass}
        />
      </label>
      <QueryState
        query={query}
        empty={!patients.length}
        emptyMessage="No patients found."
      />
      <div className="grid gap-5 md:grid-cols-2">
        {!query.error &&
          patients.map((patient) => (
            <article key={patient.id} className={panelClass}>
              <h2 className="text-xl font-semibold">{patient.fullName}</h2>
              <p className="mt-3">Date of birth: {patient.dateOfBirth}</p>
              <p className="mt-2">
                Phone: {patient.phoneNumber || 'Not provided'}
              </p>
              <Link
                to={`/doctor/patients/${patient.id}`}
                className={`${secondaryClass} mt-5`}
              >
                Open patient record
              </Link>
            </article>
          ))}
      </div>
    </Page>
  )
}
export default DoctorPatients
