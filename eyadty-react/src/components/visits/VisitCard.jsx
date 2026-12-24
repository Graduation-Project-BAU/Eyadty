import VisitRating from './VisitRating'
import { translate, messages, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge'
import { formatDateTime } from '../../utility/clinic'
import { panelClass, secondaryClass } from '../../utility/styles'
function VisitCard({ visit }) {
  useTranslation()
  return (
    <article id={`visit-${visit.id}`} tabIndex={-1} className={`${panelClass} scroll-mt-28`}>
      <div className="flex flex-wrap justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">{translate(visit.doctorName)}</h2>
          <p className="mt-2 text-muted">
            {translate(visit.specialty)} · {translate(visit.departmentName)}
          </p>
          <p className="mt-3">{translate(formatDateTime(visit.startedAt))}</p>
        </div>
        <StatusBadge status={visit.completedAt ? messages.completed : messages.inprogress} />
      </div>
      {visit.completedAt ? <VisitRating visitId={visit.id} /> : null}
      <details className="mt-5 border-t border-line pt-5">
        <summary className="cursor-pointer py-2 font-semibold text-primary-800">{t('visitDetails')}</summary>
        <dl className="mt-4 space-y-4">
          <div>
            <dt className="font-semibold">{t('complaint')}</dt>
            <dd className="mt-2 whitespace-pre-wrap break-words">
              {translate(visit.complaint || messages.notRecordedYet)}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">{t('diagnosis')}</dt>
            <dd className="mt-2 whitespace-pre-wrap break-words">
              {translate(visit.diagnosis || messages.notRecordedYet)}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">{t('instructionsForYou')}</dt>
            <dd className="mt-2 whitespace-pre-wrap break-words">
              {translate(visit.patientInstructions || messages.noInstructionsRecorded)}
            </dd>
          </div>
        </dl>
        {visit.completedAt ? (
          <p className="mt-4 text-sm text-muted">{t('completed')}{translate(formatDateTime(visit.completedAt))}
          </p>
        ) : null}
        {visit.updatedAt ? (
          <p className="mt-2 text-sm text-muted">{t('lastCorrected')}{translate(formatDateTime(visit.updatedAt))}
          </p>
        ) : null}
        <Link
          className={`${secondaryClass} mt-5`}
          to={`/my-prescriptions?visitId=${visit.id}`}
        >{t('viewPrescriptionsForThisVisit')}</Link>
      </details>
    </article>
  )
}
export default VisitCard
