import { Link } from 'react-router-dom'
import Icon from '../common/Icon'
import { bookingEnabled, initials } from '../../utility/clinic'
import { buttonClass, panelClass, secondaryClass } from '../../utility/styles'

export default function DoctorCard({ doctor }) {
  const available = bookingEnabled(doctor)
  return <article className={`${panelClass} flex h-full flex-col items-start transition-colors hover:border-primary-700/40`}>
    <div className="flex w-full flex-wrap items-center justify-between gap-3"><span aria-hidden="true" className="flex size-16 items-center justify-center rounded-panel bg-mint text-xl font-bold text-primary-800">{initials(doctor.fullName)}</span><span className={`clinic-tag ${available ? 'bg-primary-50' : 'bg-neutral-surface text-neutral-ink'}`}><span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{available ? 'Booking available' : 'Booking paused'}</span></div>
    <h2 className="mt-5 break-words text-xl font-semibold">{doctor.fullName}</h2>
    <p className="mt-2 font-medium text-primary-700">{doctor.specialty}</p>
    <p className="mt-1 text-sm text-muted">{doctor.departmentName}</p>
    {doctor.bio ? <p className="mt-4 line-clamp-3 break-words text-sm leading-relaxed text-muted">{doctor.bio}</p> : null}
    <div className="grow" />
    <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-sm text-muted"><Icon name="clock" className="size-4" />{doctor.appointmentDurationMinutes} minute appointment</p>
    <Link to={`/doctors/${doctor.id}`} className={`${available ? buttonClass : secondaryClass} mt-5 w-full`}>{available ? 'View profile & book' : 'View profile'}<Icon name="arrow" className="size-4" /></Link>
  </article>
}
