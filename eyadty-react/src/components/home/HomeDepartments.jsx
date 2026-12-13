import { t, translate, messages } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useGetDepartmentsQuery } from '../../store/api/departmentsApi'
import { ROUTES } from '../../utility/constants'
import DepartmentCard from '../departments/DepartmentCard'

function HomeDepartments() {
  useTranslation()
  const { data: departments = [], isLoading, isError, isFetching, refetch } = useGetDepartmentsQuery()

  return (
    <section aria-labelledby="home-departments-heading" className="border-t border-line pt-7 sm:pt-9">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 data-home-reveal id="home-departments-heading" className="text-3xl sm:text-4xl">{t('careAcrossOurDepartments')}</h2>
          <p data-home-reveal="1" className="mt-2 max-w-xl text-muted">{t('browseSpecialtiesAndFindDoctorsInEachDepartment')}</p>
        </div>
        <Link
          data-home-reveal="2"
          to={ROUTES.DEPARTMENTS}
          className="home-interactive inline-flex min-h-11 items-center justify-center rounded-control border border-control-border bg-surface px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50"
        >{t('viewAllDepartments')}</Link>
      </div>

      <div className="mt-5" aria-busy={isFetching}>
        {isLoading ? (
          <div data-home-reveal role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">{t('loadingDepartments')}</div>
        ) : isError ? (
          <div role="alert" className="rounded-panel border border-line bg-surface p-8">
            <h3 data-home-reveal className="font-semibold">{t('departmentsAreTemporarilyUnavailable')}</h3>
            <p data-home-reveal="1" className="mt-2 text-muted">{t('weCouldntLoadOurDepartmentsPleaseTryAgain')}</p>
            <button
              data-home-reveal="2"
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="home-interactive mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 py-2 font-semibold text-on-action hover:bg-action-hover disabled:cursor-wait disabled:opacity-60"
            >
              {translate(isFetching ? messages.tryingAgain : messages.tryAgain2)}
            </button>
          </div>
        ) : departments.length === 0 ? (
          <p data-home-reveal role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">{t('noDepartmentsToDisplayYetPleaseCheckBack')}</p>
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
