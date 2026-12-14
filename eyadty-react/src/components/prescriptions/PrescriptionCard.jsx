import { t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { formatDateTime } from '../../utility/clinic'
import { panelClass, secondaryClass } from '../../utility/styles'
import Icon from '../common/Icon'
function PrescriptionCard({ prescription }) {
  useTranslation()
  return (
    <article className={panelClass}>
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-3 text-xl font-semibold"><Icon name="medication" className="text-primary-700" />{t('prescription')}{translate(prescription.id)}</h2><span className="clinic-tag">{translate(prescription.items.length)} {translate(prescription.items.length === 1 ? t('medicationSingular') : t('medicationPlural'))}</span></div>
      <p className="mt-3">
        {translate(prescription.doctorName)} · {translate(prescription.departmentName)}
      </p>
      <p className="mt-2 text-sm text-muted">{t('issued')}{translate(formatDateTime(prescription.issuedAt))} {t('visit')}{translate(prescription.visitId)}
      </p>
      {prescription.updatedAt ? (
        <p className="mt-2 text-sm text-muted">{t('updated')}{translate(formatDateTime(prescription.updatedAt))}
        </p>
      ) : null}
      <ul aria-label={t('medicationNames')} className="mt-4 flex flex-wrap gap-2">{prescription.items.slice(0, 3).map((item, index) => <li key={item.id ?? index} className="rounded-lg border border-line px-3 py-1.5 text-sm text-muted">{item.medicationName}</li>)}{prescription.items.length > 3 ? <li className="px-2 py-1.5 text-sm text-muted">+{translate(prescription.items.length - 3)} {t('more')}</li> : null}</ul>
      <Link
        className={`${secondaryClass} mt-5`}
        to={`/my-prescriptions/${prescription.id}`}
      >{t('viewDetailsPrint')}<Icon name="arrow" className="size-4" />
      </Link>
    </article>
  )
}
export default PrescriptionCard
