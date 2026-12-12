import { Link } from 'react-router-dom'
import { useGetDepartmentsQuery } from '../../store/api/departmentsApi'
import { ROUTES } from '../../utility/constants'
import DepartmentCard from '../departments/DepartmentCard'

function HomeDepartments() {
  const { data: departments = [], isLoading, isError, isFetching, refetch } = useGetDepartmentsQuery()

  return (
    <section aria-labelledby="home-departments-heading" className="border-t border-line pt-7 sm:pt-9">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 data-home-reveal id="home-departments-heading" className="text-3xl sm:text-4xl">Care across our departments</h2>
          <p data-home-reveal="1" className="mt-2 max-w-xl text-muted">Browse specialties and find doctors in each department.</p>
        </div>
        <Link
          data-home-reveal="2"
          to={ROUTES.DEPARTMENTS}
          className="home-interactive inline-flex min-h-11 items-center justify-center rounded-control border border-control-border bg-surface px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50"
        >
          View all departments
        </Link>
      </div>

      <div className="mt-5" aria-busy={isFetching}>
        {isLoading ? (
          <div data-home-reveal role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">
            Loading departments…
          </div>
        ) : isError ? (
          <div role="alert" className="rounded-panel border border-line bg-surface p-8">
            <h3 data-home-reveal className="font-semibold">Departments are temporarily unavailable</h3>
            <p data-home-reveal="1" className="mt-2 text-muted">We couldn’t load our departments. Please try again.</p>
            <button
              data-home-reveal="2"
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="home-interactive mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 py-2 font-semibold text-on-action hover:bg-action-hover disabled:cursor-wait disabled:opacity-60"
            >
              {isFetching ? 'Trying again…' : 'Try Again'}
            </button>
          </div>
        ) : departments.length === 0 ? (
          <p data-home-reveal role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">
            No departments to display yet. Please check back later.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.slice(0, 3).map((department, index) => (
              <li key={department.id} data-home-reveal={index} className="min-w-0">
                <DepartmentCard department={department} headingAs="h3" compact />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default HomeDepartments
