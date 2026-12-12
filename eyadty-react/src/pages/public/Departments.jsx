import { useEffect, useState } from 'react'
import facilities from '../../assets/home/facilities-720.webp'
import DirectoryGrid from '../../components/common/DirectoryGrid'
import Icon from '../../components/common/Icon'
import DepartmentCard from '../../components/departments/DepartmentCard'
import { useGetDepartmentsQuery } from '../../store/api/departmentsApi'

function Departments() {
  const [search, setSearch] = useState('')
  const { data: departments = [], isLoading, isError, isFetching, refetch } = useGetDepartmentsQuery()
  const searchTerm = search.trim().toLowerCase()
  const filteredDepartments = departments.filter(department =>
    department.name.toLowerCase().includes(searchTerm),
  )

  useEffect(() => { document.title = 'Departments | Eyadty' }, [])

  return (
    <section aria-labelledby="departments-heading">
      <div className="grid items-center gap-4 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] md:gap-8">
        <div>
          <h1 id="departments-heading" className="directory-intro text-3xl sm:text-5xl">Find the right department</h1>
          <p data-step="1" className="directory-intro mt-2 max-w-md leading-relaxed text-muted sm:text-lg">
            Explore our specialties and find the doctors who can help.
          </p>
        </div>
        <div className="h-32 overflow-hidden rounded-panel border border-line bg-surface sm:h-40 lg:h-48">
          <img
            src={facilities}
            alt="Illustrative photo of a hospital corridor"
            className="directory-hero-photo size-full object-cover object-[50%_54%]"
            fetchPriority="high"
          />
        </div>
      </div>

      <div data-step="2" className="directory-intro mt-5 max-w-xl sm:mt-6">
        <label htmlFor="department-search" className="mb-2 block text-sm font-semibold">Search by department name</label>
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-48 flex-1">
            <Icon name="search" className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-muted" />
            <input
              id="department-search"
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="e.g. Cardiology"
              data-selected={Boolean(searchTerm)}
              className="directory-filter-control min-h-11 w-full rounded-control border border-control-border bg-surface py-2 pl-9 pr-3 text-ink placeholder:text-muted"
            />
          </div>
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="clinic-button min-h-11 rounded-control border border-control-border bg-surface px-4 py-2 font-semibold text-primary-800 hover:bg-primary-50"
            >
              Clear search
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-5" aria-busy={isFetching}>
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
              className="mt-5 min-h-11 rounded-control bg-action px-5 py-2 font-semibold text-on-action transition-colors hover:bg-action-hover disabled:cursor-wait disabled:opacity-60"
            >
              {isFetching ? 'Trying again…' : 'Try Again'}
            </button>
          </div>
        ) : departments.length === 0 ? (
          <p role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">No departments to display yet. Please check back later.</p>
        ) : (
          <>
            <p role="status" className="mb-3 text-sm text-muted">
              {filteredDepartments.length} {filteredDepartments.length === 1 ? 'department' : 'departments'} found
            </p>
            {filteredDepartments.length === 0 ? (
              <div className="rounded-panel border border-line bg-surface p-8">
                <h2 className="text-xl">No matching departments</h2>
                <p className="mt-2 text-muted">Try another department name or clear your search.</p>
              </div>
            ) : (
              <DirectoryGrid>
                {filteredDepartments.map(department => (
                  <li key={department.id} className="min-w-0">
                    <DepartmentCard department={department} />
                  </li>
                ))}
              </DirectoryGrid>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default Departments
