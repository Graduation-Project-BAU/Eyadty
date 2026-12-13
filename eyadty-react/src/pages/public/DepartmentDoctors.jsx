import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useGetDepartmentQuery, useGetDepartmentDoctorsQuery } from '../../store/api/departmentsApi'
import { ROUTES } from '../../utility/constants'
import DoctorCard from '../../components/doctor/DoctorCard'
import DirectoryGrid from '../../components/common/DirectoryGrid'
import Icon from '../../components/common/Icon'
import { bookingEnabled } from '../../utility/clinic'
import { inputClass } from '../../utility/styles'

function DepartmentDoctors() {
  useTranslation()
  const { id } = useParams()
  const { state } = useLocation()
  const departmentId = Number(id)
  const isValidId = /^\d+$/.test(id) && Number.isInteger(departmentId) && departmentId > 0 && departmentId <= 2147483647
  const departmentQuery = useGetDepartmentQuery(departmentId, { skip: !isValidId })
  const doctorsQuery = useGetDepartmentDoctorsQuery(departmentId, { skip: !isValidId })
  const department = departmentQuery.currentData
  const departmentName = department?.name ?? (state?.departmentId === departmentId ? state.departmentName : '')
  const [search, setSearch] = useState('')
  const [availableOnly, setAvailableOnly] = useState(false)
  const doctors = (doctorsQuery.currentData ?? []).filter(doctor =>
    (!availableOnly || (department?.isBookingEnabled && bookingEnabled(doctor))) &&
    `${doctor.fullName} ${doctor.specialty}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const notFound = !isValidId || departmentQuery.error?.status === 404 || doctorsQuery.error?.status === 404
  const hasError = departmentQuery.isError || doctorsQuery.isError
  const isFetching = departmentQuery.isFetching || doctorsQuery.isFetching
  const isLoading = !hasError && (!department || !doctorsQuery.currentData)
  const heading = notFound ? messages.departmentNotFound : departmentName ? t('doctors2', { value0: translate(departmentName) }) : messages.departmentDoctors
  useEffect(() => { document.title = t('eyadty', { value0: translate(heading) }) }, [heading])

  function retry() {
    departmentQuery.refetch()
    doctorsQuery.refetch()
  }

  return (
    <section aria-labelledby="department-doctors-heading">
      <div className="directory-intro flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 id="department-doctors-heading" className="min-w-0 break-words">{translate(heading)}</h1>
          {!notFound && !hasError && !isLoading ? (
            <p role="status" className="rounded-control bg-primary-50 px-2.5 py-1 text-sm font-semibold text-primary-800">
              {translate(doctors.length)} {translate(doctors.length === 1 ? messages.doctorSingular : messages.doctorPlural)}{t('found')}</p>
          ) : null}
        </div>
        <Link to={ROUTES.DEPARTMENTS} className="clinic-button inline-flex min-h-11 items-center gap-2 rounded-control px-2 font-semibold text-primary-800 hover:bg-primary-50">
          <Icon name="back" className="size-4" />{t('backToDepartments')}</Link>
      </div>
      <div className="mt-4" aria-busy={isFetching}>
        {notFound ? (
          <p role="status" className="text-muted">{t('thisDepartmentCouldNotBeFoundExploreOur')}</p>
        ) : hasError ? (
          <div role="alert" className="rounded-panel border border-line bg-surface p-8">
            <h2 className="text-xl">{t('doctorsAreTemporarilyUnavailable')}</h2>
            <p className="mt-2 text-muted">{t('weCouldntLoadThisDepartmentsDoctorsPleaseTry')}</p>
            <button type="button" onClick={retry} disabled={isFetching} className="mt-5 min-h-11 rounded-control bg-action px-5 py-2 font-semibold text-on-action hover:bg-action-hover disabled:cursor-wait disabled:opacity-60">
              {translate(isFetching ? messages.tryingAgain : messages.tryAgain2)}
            </button>
          </div>
        ) : isLoading ? (
          <p role="status" className="rounded-panel border border-line bg-surface p-8 text-muted">{t('loadingDoctors')}</p>
        ) : (
          <>
            {department.description ? <p className="directory-intro max-w-2xl break-words text-base text-muted sm:text-lg">{translate(department.description)}</p> : null}
            <div data-step="1" className="directory-intro mt-5 flex flex-wrap items-end gap-3 rounded-panel border border-line bg-surface p-4 sm:p-5">
              <label className="block min-w-0 flex-[1_1_16rem] sm:max-w-xl">
                <span className="mb-2 block text-sm font-semibold">{t('searchDoctorsInThisDepartment')}</span>
                <input type="search" value={search} onChange={event => setSearch(event.target.value)} data-selected={Boolean(search.trim())} className={`${inputClass} directory-filter-control`} placeholder={t('doctorNameOrSpecialty')} />
              </label>
              <label data-selected={availableOnly} className="directory-filter-control flex min-h-12 cursor-pointer items-center gap-2 rounded-control border border-line bg-surface px-3 text-sm font-medium">
                <input type="checkbox" checked={availableOnly} onChange={event => setAvailableOnly(event.target.checked)} className="size-4 accent-primary-700" />{t('availableForBookingOnly')}</label>
            </div>
            {!department.isBookingEnabled ? (
              <p className="directory-intro mt-4 flex items-center gap-2 rounded-control border border-line bg-warning-surface px-4 py-3 text-sm font-medium text-warning-ink">
                <Icon name="pause" className="size-4" />{t('newBookingsInThisDepartmentAreCurrentlyPaused')}</p>
            ) : null}
            {doctors.length === 0 ? (
              <p role="status" className="mt-8 rounded-panel border border-line bg-surface p-8 text-muted">{translate(search || availableOnly ? messages.noDoctorsMatchTheseFiltersTryAnotherName : messages.noDoctorsAreListedInThisDepartmentYet)}</p>
            ) : (
              <div className="mt-4">
                <DirectoryGrid>
                  {doctors.map(doctor => (
                    <li key={doctor.id} className="min-w-0">
                      <DoctorCard doctor={{ ...doctor, departmentBookingEnabled: department.isBookingEnabled && doctor.departmentBookingEnabled }} />
                    </li>
                  ))}
                </DirectoryGrid>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default DepartmentDoctors
