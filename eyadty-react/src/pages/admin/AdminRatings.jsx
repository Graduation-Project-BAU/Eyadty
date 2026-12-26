import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useGetAdminRatingsQuery } from '../../store/api/ratingsApi'
import { ratingStatistics } from '../../utility/ratingStatistics'
import { translate } from '../../i18n/index.js'
import { panelClass, inputClass, secondaryClass } from '../../utility/styles'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import Pagination from '../../components/common/Pagination'
import Icon from '../../components/common/Icon'
import RatingComparisonChart from '../../components/admin/RatingComparisonChart'
import RatingDistributionChart from '../../components/admin/RatingDistributionChart'

const refreshOptions = { pollingInterval: 60000, skipPollingIfUnfocused: true }
const empty = []

export default function AdminRatings() {
  const { t, i18n } = useTranslation()
  const ratingsQuery = useGetAdminRatingsQuery(undefined, refreshOptions)
  const [departmentId, setDepartmentId] = useState('')
  const [doctorId, setDoctorId] = useState('')
  const [page, setPage] = useState(1)
  const ratings = ratingsQuery.currentData ?? empty
  const doctors = useMemo(() => ratings.map(row => ({ id: row.doctorId, fullName: row.doctorName,
    departmentId: row.departmentId, departmentName: row.departmentName, isActive: row.isActive })), [ratings])
  const departments = [...new Map(doctors.map(doctor => [String(doctor.departmentId), doctor.departmentName])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1], i18n.language))
  const choices = doctors.filter(doctor => !departmentId || String(doctor.departmentId) === departmentId)
  const stats = useMemo(() => ratingStatistics(doctors, ratings, departmentId, doctorId), [doctors, ratings, departmentId, doctorId])
  const chartDoctors = useMemo(() => stats.rows.filter(doctor => doctor.count).slice(0, 10), [stats])
  const number = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 })
  const ready = Boolean(ratingsQuery.currentData && !ratingsQuery.error)
  const pending = ratingsQuery.isFetching
  const pageSize = 10
  const currentPage = Math.min(page, Math.max(1, Math.ceil(stats.rows.length / pageSize)))
  const metrics = [
    [t('adminRatingsAverage'), stats.average == null ? '—' : `${number.format(stats.average)} / ${number.format(5)}`, 'star'],
    [t('adminRatingsTotal'), number.format(stats.count), 'clipboard'],
    [t('adminRatingsRatedDoctors'), number.format(stats.ratedDoctors), 'users'],
    [t('adminRatingsFiveStarShare'), stats.fiveStarPercentage == null ? '—' : new Intl.NumberFormat(i18n.language, { style: 'percent', maximumFractionDigits: 1 }).format(stats.fiveStarPercentage / 100), 'star'],
  ]
  return <Page title={t('adminRatingsTitle')} description={t('adminRatingsDescription')}
    actions={<button type="button" className={secondaryClass} disabled={pending} onClick={ratingsQuery.refetch}>
      <Icon name="refresh" className={`size-4 ${pending ? 'motion-safe:animate-spin' : ''}`} />{t('refresh')}
    </button>}>
    <div className={`${panelClass} mb-6 grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_auto]`}>
      <label><span className="mb-2 block text-sm font-semibold">{t('department')}</span>
        <select className={inputClass} value={departmentId} onChange={event => { setDepartmentId(event.target.value); setDoctorId(''); setPage(1) }}>
          <option value="">{t('allDepartments')}</option>
          {departments.map(([id, name]) => <option key={id} value={id}>{translate(name)}</option>)}
        </select>
      </label>
      <label><span className="mb-2 block text-sm font-semibold">{t('doctor')}</span>
        <select className={inputClass} value={doctorId} onChange={event => { setDoctorId(event.target.value); setPage(1) }}>
          <option value="">{t('allDoctors')}</option>
          {choices.map(doctor => <option key={doctor.id} value={doctor.id}>{translate(doctor.fullName)}</option>)}
        </select>
      </label>
      {departmentId || doctorId ? <button type="button" className={secondaryClass} onClick={() => { setDepartmentId(''); setDoctorId(''); setPage(1) }}>{t('clearFilters')}</button> : null}
    </div>
    {!ready ? <QueryState query={ratingsQuery} /> : <>
      <p className="mb-5 text-sm text-muted">{t('adminRatingsRealOnly')}</p>
      <dl className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([label, value, icon]) => <div key={label} className={`${panelClass} flex items-start justify-between gap-3`}>
          <div><dt className="text-sm font-semibold text-muted">{label}</dt><dd className="mt-3 text-3xl font-bold tabular-nums text-ink" dir="ltr">{value}</dd></div>
          <span aria-hidden="true" className="rounded-control bg-primary-50 p-2.5 text-primary-700"><Icon name={icon} className="size-5" /></span>
        </div>)}
      </dl>
      <div className="mb-6 grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section className={panelClass} aria-labelledby="rating-comparison-heading">
          <h2 id="rating-comparison-heading" className="text-xl font-semibold">{t('adminRatingsComparison')}</h2>
          <p className="mb-5 mt-2 text-sm text-muted">{t('adminRatingsTopTen')}</p>
          {chartDoctors.length ? <RatingComparisonChart doctors={chartDoctors} /> : <p role="status" className="py-16 text-center text-muted">{t('adminRatingsEmpty')}</p>}
        </section>
        <section className={`${panelClass} flex flex-col`} aria-labelledby="rating-distribution-heading">
          <h2 id="rating-distribution-heading" className="text-xl font-semibold">{t('adminRatingsDistribution')}</h2>
          {stats.count ? <RatingDistributionChart distribution={stats.distribution} total={stats.count} />
            : <p role="status" className="py-16 text-center text-muted">{t('adminRatingsEmpty')}</p>}
        </section>
      </div>
      <section className={panelClass} aria-labelledby="rating-details-heading">
        <h2 id="rating-details-heading" className="mb-5 text-xl font-semibold">{t('adminRatingsDetails')}</h2>
        <QueryState query={{}} empty={!stats.rows.length} emptyMessage={t('adminRatingsNoDoctors')} />
        {stats.rows.length ? <>
          <div className="space-y-4 md:hidden">{stats.rows.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(doctor => <article key={doctor.id} className="rounded-control border border-line p-4">
            <Link to={`/doctors/${doctor.id}`} className="font-semibold text-primary-800 underline-offset-4 hover:underline">{translate(doctor.fullName)}</Link>
            <p className="mt-2 text-sm text-muted">{translate(doctor.departmentName)}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm"><div><dt className="text-muted">{t('adminRatingsAverage')}</dt><dd className="mt-1 font-semibold">{doctor.average == null ? t('adminRatingsNoReviews') : <bdi dir="ltr">{number.format(doctor.average)} / {number.format(5)}</bdi>}</dd></div><div><dt className="text-muted">{t('adminRatingsCount')}</dt><dd className="mt-1 font-semibold">{number.format(doctor.count)}</dd></div></dl>
          </article>)}</div>
          <div className="hidden overflow-x-auto md:block"><table className="clinic-table">
            <caption className="sr-only">{t('adminRatingsDetails')}</caption>
            <thead><tr>{['doctor', 'department', 'adminRatingsAverage', 'adminRatingsCount'].map(key => <th key={key} scope="col">{t(key)}</th>)}</tr></thead>
            <tbody>{stats.rows.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(doctor => <tr key={doctor.id}>
              <th scope="row" className="border-t border-line px-5 py-5 text-start font-semibold"><Link to={`/doctors/${doctor.id}`} className="text-primary-800 hover:underline">{translate(doctor.fullName)}</Link></th>
              <td>{translate(doctor.departmentName)}</td><td>{doctor.average == null ? <span className="text-muted">{t('adminRatingsNoReviews')}</span> : <span className="inline-flex items-center gap-2 font-semibold"><span aria-hidden="true" className="text-amber-600">★</span><bdi dir="ltr">{number.format(doctor.average)} / {number.format(5)}</bdi></span>}</td>
              <td className="tabular-nums">{number.format(doctor.count)}</td>
            </tr>)}</tbody>
          </table></div>
          {stats.rows.length > pageSize ? <Pagination page={currentPage} pageSize={pageSize} totalCount={stats.rows.length} onChange={setPage} disabled={pending} /> : null}
        </> : null}
      </section>
    </>}
  </Page>
}
