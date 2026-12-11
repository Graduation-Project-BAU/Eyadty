import { Link } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'
import HomeDepartments from '../../components/home/HomeDepartments'
import Icon from '../../components/common/Icon'

function Home() {
  return (
    <>
    <section
      aria-labelledby="home-heading"
      className="grid items-center gap-10 py-6 sm:py-10 lg:min-h-[30rem] lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-12"
    >
      <div>
        <h1
          id="home-heading"
          className="max-w-2xl text-[clamp(2.75rem,4.7vw,4.25rem)] leading-[1.08] tracking-[-0.045em]"
        >
          Your health.<br />
          <span className="text-primary-700">A simpler journey.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
          Find the right doctor, book your appointment, and keep your visits
          and prescriptions together. Your care starts with Eyadty.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            to={ROUTES.DOCTORS}
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-control bg-primary-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-800"
          >
            <Icon name="search" />Find a doctor
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <Link
            to={ROUTES.DEPARTMENTS}
            className="inline-flex min-h-12 items-center justify-center rounded-control border border-control-border bg-surface px-6 py-3 font-semibold text-ink transition-colors hover:bg-primary-50"
          >
            <Icon name="grid" className="mr-2 size-5" />Explore departments
          </Link>
        </div>
      </div>

      <div aria-hidden="true" className="mx-auto w-full max-w-md lg:max-w-none">
        <svg viewBox="0 0 480 440" fill="none" className="mx-auto h-auto w-full max-w-[28rem]">
          <circle cx="240" cy="220" r="190" className="fill-mint" />
          <ellipse cx="240" cy="230" rx="218" ry="65" transform="rotate(-24 240 230)" className="stroke-primary-200" strokeWidth="13" />
          <path d="M210 105h60a18 18 0 0 1 18 18v49h49a18 18 0 0 1 18 18v60a18 18 0 0 1-18 18h-49v49a18 18 0 0 1-18 18h-60a18 18 0 0 1-18-18v-49h-49a18 18 0 0 1-18-18v-60a18 18 0 0 1 18-18h49v-49a18 18 0 0 1 18-18Z" className="fill-primary-50 stroke-primary-700" strokeWidth="3" strokeLinejoin="round" />
          <path d="M43 306c71 34 263-13 374-115" className="stroke-primary-200" strokeWidth="10" strokeLinecap="round" />
        </svg>
      </div>
    </section>
    <HomeDepartments />
    <section aria-labelledby="care-steps-title" className="mt-16 border-t border-line py-12 sm:mt-20 sm:py-16">
      <h2 id="care-steps-title" className="text-3xl tracking-tight sm:text-4xl">From booking to follow-up</h2>
      <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-0">
        {[
          ['Find your doctor', 'Search by department to see available doctors and choose the right one for you.'],
          ['Choose your time', 'Pick a convenient appointment time from the available slots and book in a few steps.'],
          ['Keep your care together', 'Access your appointments, visits, and prescriptions in one place, any time.'],
        ].map(([title, description], index) => <li key={title} className="min-w-0 border-line md:px-8 md:first:pl-0 md:last:pr-0 md:not-first:border-l"><span className="mb-5 flex size-12 items-center justify-center rounded-control bg-mint text-2xl font-bold text-primary-700">{index + 1}</span><h3 className="text-xl font-semibold">{title}</h3><p className="mt-3 max-w-sm leading-relaxed text-muted">{description}</p></li>)}
      </ol>
    </section>
    </>
  )
}

export default Home
