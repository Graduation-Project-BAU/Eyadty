import DoctorRating from './DoctorRating'
import { translate, messages, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { generatePath, Link } from 'react-router-dom'
import Icon from '../common/Icon'
import { bookingEnabled, initials } from '../../utility/clinic'
import { buttonClass, secondaryClass } from '../../utility/styles'
import { ROUTES } from '../../utility/constants'
import '../common/Directory.css'

export default function DoctorCard({ doctor, headingAs: Heading = 'h2' }) {
  useTranslation()
  const available = bookingEnabled(doctor)
  return (
    <article className="directory-card flex h-full min-w-0 flex-col rounded-panel border border-line bg-surface p-5 shadow-panel hover:border-primary-700/50 focus-within:border-primary-700/60 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <span aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary-700/20 bg-mint text-xl font-bold text-primary-800">
          <span className="directory-portrait">{translate(initials(doctor.fullName))}</span>
        </span>
        <span className={`inline-flex items-center gap-1.5 rounded-control px-2.5 py-1.5 text-xs font-semibold ${available ? 'bg-primary-50 text-primary-800' : 'bg-warning-surface text-warning-ink'}`}>
          <Icon name={available ? 'check' : 'pause'} className="size-4" />
          {translate(available ? messages.bookingAvailable : messages.bookingPaused)}
        </span>
      </div>
      <DoctorRating doctorId={doctor.id} /><Heading className="break-words text-xl font-semibold">{translate(doctor.fullName)}</Heading>
      <p className="mt-1 break-words font-medium text-primary-700">{translate(doctor.specialty)}</p>
      <p className="mt-1 flex items-center gap-2 text-sm text-muted"><Icon name="grid" className="size-4" />{translate(doctor.departmentName)}</p>
      {doctor.bio ? <p className="mt-3 line-clamp-3 break-words text-sm leading-relaxed text-muted">{translate(doctor.bio)}</p> : null}
      <div className="mt-auto pt-4">
        <p className="flex items-center gap-2 border-t border-line pt-3 text-sm text-muted"><Icon name="clock" className="size-4" />{translate(doctor.appointmentDurationMinutes)} {t('minuteAppointment')}</p>
        <Link
          to={generatePath(ROUTES.DOCTOR_DETAILS, { id: doctor.id })}
          aria-label={t('viewProfileFor', { value0: doctor.fullName })}
          className={`directory-action ${available ? buttonClass : secondaryClass} mt-4 w-full`}
        >{t('viewProfile')}<Icon name="arrow" className="directory-arrow size-4" />
        </Link>
      </div>
    </article>
  )
}
