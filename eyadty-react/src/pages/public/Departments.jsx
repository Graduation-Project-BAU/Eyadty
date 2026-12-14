import { messages, t, translate, matchesClinicSearch } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import facilities from '../../assets/home/facilities-720.webp'
import DirectoryGrid from '../../components/common/DirectoryGrid'
import Icon from '../../components/common/Icon'
import DepartmentCard from '../../components/departments/DepartmentCard'
import { useGetDepartmentsQuery } from '../../store/api/departmentsApi'

function Departments() {
  const { i18n } = useTranslation()
  const [search, setSearch] = useState('')
  const searchTerm = search.trim()
  const { data: departments = [], isLoading, isError, isFetching, refetch } = useGetDepartmentsQuery()
  const filteredDepartments = departments.filter(department =>
    matchesClinicSearch(search, department.name, department.description),
  )

  useEffect(() => { document.title = t('departmentsEyadty') }, [i18n.language])

  return (
    <section aria-labelledby="departments-heading">
      <div className="grid items-center gap-4 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] md:gap-8">
        <div>
          <h1 id="departments-heading" className="directory-intro text-3xl sm:text-5xl">{t('findTheRightDepartment')}</h1>
          <p data-step="1" className="directory-intro mt-2 max-w-md leading-relaxed text-muted sm:text-lg">{t('exploreOurSpecialtiesAndFindTheDoctorsWho')}</p>
        </div>
        <div className="h-32 overflow-hidden rounded-panel border border-line bg-surface sm:h-40 lg:h-48">
          <img
            src={facilities}
            alt={t('illustrativePhotoOfAHospitalCorridor')}
            className="directory-hero-photo size-full object-cover object-[50%_54%]"
            fetchPriority="high"
          />
        </div>
      </div>

      <div data-step="2" className="directory-intro mt-5 max-w-xl sm:mt-6">
        <label htmlFor="department-search" className="mb-2 block text-sm font-semibold">{t('searchByDepartmentName')}</label>
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-48 flex-1">
            <Icon name="search" className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted" />
            <input
              id="department-search"
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={t('exampleDepartment')}
              data-selected={Boolean(searchTerm)}
              className="directory-filter-control min-h-11 w-full rounded-control border border-control-border bg-surface py-2 ps-9 pe-3 text-ink placeholder:text-muted"
            />
          </div>
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="clinic-button min-h-11 rounded-control border border-control-border bg-surface px-4 py-2 font-semibold text-primary-800 hover:bg-primary-50"
            >{t('clearSearch')}</button>
          ) : null}
        </div>
      </div>

      <div className="mt-5" aria-busy={isFetching}>
        {isLoading ? (
          <p role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">{t('loadingDepartments')}</p>
        ) : isError ? (
          <div role="alert" className="rounded-panel border border-line bg-surface p-8">
            <h2 className="text-xl">{t('departmentsAreTemporarilyUnavailable')}</h2>
            <p className="mt-2 text-muted">{t('weCouldntLoadOurDepartmentsPleaseTryAgain')}</p>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-5 min-h-11 rounded-control bg-action px-5 py-2 font-semibold text-on-action transition-colors hover:bg-action-hover disabled:cursor-wait disabled:opacity-60"
            >
              {translate(isFetching ? messages.tryingAgain : messages.tryAgain2)}
            </button>
          </div>
        ) : departments.length === 0 ? (
          <p role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">{t('noDepartmentsToDisplayYetPleaseCheckBack')}</p>
        ) : (
          <>
            <p role="status" className="mb-3 text-sm text-muted">
              {translate(filteredDepartments.length)} {translate(filteredDepartments.length === 1 ? messages.departmentSingular : messages.departmentPlural)}{t('found')}</p>
            {filteredDepartments.length === 0 ? (
              <div className="rounded-panel border border-line bg-surface p-8">
                <h2 className="text-xl">{t('noMatchingDepartments')}</h2>
                <p className="mt-2 text-muted">{t('tryAnotherDepartmentNameOrClearYourSearch')}</p>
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
