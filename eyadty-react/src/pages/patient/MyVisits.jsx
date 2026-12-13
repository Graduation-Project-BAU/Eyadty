import { t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useGetMyVisitsQuery } from '../../store/api/recordsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import VisitCard from '../../components/visits/VisitCard'
import { inputClass, secondaryClass } from '../../utility/styles'
function MyVisits() {
  useTranslation()
  const query = useGetMyVisitsQuery()
  const [search, setSearch] = useState('')
  const [doctorId, setDoctorId] = useState('')
  const [status, setStatus] = useState('')
  const doctors = [...new Map((query.currentData ?? []).map(visit => [String(visit.doctorId), visit.doctorName])).entries()].sort((a, b) => a[1].localeCompare(b[1]))
  const { hash } = useLocation()
  const lastOpened = useRef('')
  useEffect(() => {
    if (!/^#visit-[1-9]\d*$/.test(hash) || lastOpened.current === hash || query.isFetching) return
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    target.querySelector('details')?.setAttribute('open', '')
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
    target.focus({ preventScroll: true })
    lastOpened.current = hash
  }, [hash, query.currentData, query.isFetching, search])
  const visits = (query.currentData ?? []).filter((visit) =>
    (!doctorId || String(visit.doctorId) === doctorId) &&
    (!status || Boolean(visit.updatedAt) === (status === 'updated')) &&
    `${visit.doctorName} ${visit.departmentName} ${visit.diagnosis}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  ).sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt))
  return (
    <Page
      title={t('myVisits')}
      description={t('yourVisitHistoryAndInstructionsSharedWithYou')}
      actions={
        <button
          onClick={query.refetch}
          disabled={query.isFetching}
          className={secondaryClass}
        >{t('refresh')}</button>
      }
    >
      <div className="mb-5 grid items-end gap-4 md:grid-cols-[1.5fr_1fr_1fr]">
      <label className="block">
        <span className="mb-2 block font-semibold">{t('searchVisits')}</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('doctorDepartmentOrDiagnosis')}
          className={inputClass}
        />
      </label>
      <label><span className="mb-2 block font-semibold">{t('doctor')}</span><select value={doctorId} onChange={event => setDoctorId(event.target.value)} className={inputClass}><option value="">{t('allDoctors')}</option>{doctors.map(([id, name]) => <option key={id} value={id}>{translate(name)}</option>)}</select></label>
      <label><span className="mb-2 block font-semibold">{t('recordUpdates')}</span><select value={status} onChange={event => setStatus(event.target.value)} className={inputClass}><option value="">{t('allVisits')}</option><option value="updated">{t('correctedNotes')}</option><option value="original">{t('originalNotes')}</option></select></label>
      </div>
      {query.currentData && !query.error ? <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-muted">{translate(visits.length)} {t('visitsFound')}</p>{search || doctorId || status ? <button type="button" className={secondaryClass} onClick={() => { setSearch(''); setDoctorId(''); setStatus('') }}>{t('clearFilters')}</button> : null}</div> : null}
      <QueryState
        query={query}
        empty={!visits.length}
        emptyMessage={t('noVisitsFound')}
      />
      <div className="space-y-5">
        {!query.error &&
          visits.map((visit) => <VisitCard key={visit.id} visit={visit} />)}
      </div>
    </Page>
  )
}
export default MyVisits
