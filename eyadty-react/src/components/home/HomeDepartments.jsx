import { Link } from 'react-router-dom'
import { useGetDepartmentsQuery } from '../../store/api/departmentsApi'
import { ROUTES } from '../../utility/constants'
import DepartmentCard from '../departments/DepartmentCard'

function HomeDepartments() {
  const { data: departments = [], isLoading, isError, isFetching, refetch } = useGetDepartmentsQuery()

  return (
    <section aria-labelledby="home-departments-heading" className="mt-16 border-t border-line pt-12 sm:mt-20 sm:pt-16">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="home-departments-heading" className="text-3xl sm:text-4xl">Care across our departments</h2>
          <p className="mt-3 max-w-xl text-muted">Explore our departments and take the next step in your care.</p>
        </div>
        <Link
          to={ROUTES.DEPARTMENTS}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control border border-control-border bg-surface px-5 py-2 font-semibold text-primary-800 transition-colors hover:bg-primary-50"
        >
          View all departments
        </Link>
      </div>

      <div className="mt-8" aria-busy={isFetching}>
        {isLoading ? (
          <div role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">
            Loading departments…
          </div>
        ) : isError ? (
          <div role="alert" className="rounded-panel border border-line bg-surface p-8">
            <h3 className="font-semibold">Departments are temporarily unavailable</h3>
            <p className="mt-2 text-muted">We couldn’t load our departments. Please try again.</p>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-primary-700 px-5 py-2 font-semibold text-white transition-colors hover:bg-primary-800 disabled:cursor-wait disabled:opacity-60"
            >
              {isFetching ? 'Trying again…' : 'Try Again'}
            </button>
          </div>
        ) : departments.length === 0 ? (
          <p role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">
            No departments to display yet. Please check back later.
          </p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {departments.slice(0, 3).map(department => (
              <li key={department.id} className="min-w-0">
                <DepartmentCard department={department} headingAs="h3" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default HomeDepartments
