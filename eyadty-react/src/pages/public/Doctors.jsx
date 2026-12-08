import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useGetDoctorsQuery } from '../../store/api/doctorsApi'
import QueryState from '../../components/common/QueryState'
import Page from '../../components/common/Page'
import { bookingEnabled, initials } from '../../utility/clinic'
import { panelClass, inputClass, secondaryClass } from '../../utility/styles'

function Doctors() {
  const query = useGetDoctorsQuery()
  const [search, setSearch] = useState('')
  const doctors = (query.currentData ?? []).filter((doctor) =>
    `${doctor.fullName} ${doctor.specialty} ${doctor.departmentName}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )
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
      <label className="block max-w-xl">
        <span className="mb-2 block font-semibold">
          Search doctors, specialties, or departments
        </span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className={inputClass}
        />
      </label>
      <QueryState
        query={query}
        empty={!doctors.length}
        emptyMessage="No doctors match your search."
      />
      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {!query.error &&
          doctors.map((doctor) => (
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
    </Page>
  )
}
export default Doctors
