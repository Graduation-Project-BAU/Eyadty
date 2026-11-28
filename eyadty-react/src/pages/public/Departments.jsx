import { useState } from 'react'
import DepartmentCard from '../../components/departments/DepartmentCard'
import { useGetDepartmentsQuery } from '../../store/api/departmentsApi'

function Departments() {
  const [search, setSearch] = useState('')
  const { data: departments = [], isLoading, isError, isFetching, refetch } = useGetDepartmentsQuery()
  const searchTerm = search.trim().toLowerCase()
  const filteredDepartments = departments.filter(department =>
    department.name.toLowerCase().includes(searchTerm),
  )

  return (
    <section aria-labelledby="departments-heading">
      <h1 id="departments-heading">Departments</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        Explore our departments and find the care you need.
      </p>

      <div className="mt-8 max-w-xl">
        <label htmlFor="department-search" className="mb-2 block text-sm font-semibold">Search by department name</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="department-search"
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="e.g. Cardiology"
            className="min-h-12 min-w-0 flex-1 rounded-control border border-control-border bg-surface px-4 py-3 text-ink placeholder:text-muted"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="min-h-12 rounded-control border border-control-border bg-surface px-5 py-3 font-semibold text-primary-800 transition-colors hover:bg-primary-50"
            >
              Clear search
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-8" aria-busy={isFetching}>
        {isLoading ? (
          <p role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">Loading departments…</p>
        ) : isError ? (
          <div role="alert" className="rounded-panel border border-line bg-surface p-8">
            <h2 className="text-xl">Departments are temporarily unavailable</h2>
            <p className="mt-2 text-muted">We couldn’t load our departments. Please try again.</p>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-5 min-h-11 rounded-control bg-primary-700 px-5 py-2 font-semibold text-white transition-colors hover:bg-primary-800 disabled:cursor-wait disabled:opacity-60"
            >
              {isFetching ? 'Trying again…' : 'Try Again'}
            </button>
          </div>
        ) : departments.length === 0 ? (
          <p role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">No departments to display yet. Please check back later.</p>
        ) : (
          <>
            <p role="status" className="mb-5 text-sm text-muted">
              {filteredDepartments.length} {filteredDepartments.length === 1 ? 'department' : 'departments'} found
            </p>
            {filteredDepartments.length === 0 ? (
              <div className="rounded-panel border border-line bg-surface p-8">
                <h2 className="text-xl">No matching departments</h2>
                <p className="mt-2 text-muted">Try another department name or clear your search.</p>
              </div>
            ) : (
              <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredDepartments.map(department => (
                  <li key={department.id} className="min-w-0">
                    <DepartmentCard department={department} />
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

export default Departments
