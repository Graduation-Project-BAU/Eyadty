import { Link } from 'react-router-dom'
import Icon from '../common/Icon'
export default function Footer() {
  return <footer className="mt-auto border-t border-line bg-surface">
    <div className="mx-auto grid max-w-7xl items-center gap-7 px-5 py-8 sm:px-8 md:grid-cols-[1fr_auto_1fr] md:gap-10">
      <div><Link to="/" className="text-2xl font-bold tracking-tight text-primary-700">Eyadty.</Link><p className="mt-2 text-sm text-muted">A simpler way to manage your care.</p></div>
      <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink"><Link to="/departments" className="inline-flex min-h-11 items-center hover:text-primary-700">Departments</Link><Link to="/doctors" className="inline-flex min-h-11 items-center hover:text-primary-700">Doctors</Link><Link to="/login" className="inline-flex min-h-11 items-center hover:text-primary-700">Sign in</Link></nav>
      <p className="flex max-w-xs items-center gap-3 text-sm leading-relaxed text-muted md:justify-self-end"><Icon name="calendar" className="size-5 text-primary-700" />Appointments are shown in clinic time (Asia/Amman).</p>
    </div>
  </footer>
}
