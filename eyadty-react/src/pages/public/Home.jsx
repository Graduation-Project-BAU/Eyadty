import { Link } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'
import HomeDepartments from '../../components/home/HomeDepartments'

function Home() {
  return (
    <>
    <section
      aria-labelledby="home-heading"
      className="grid items-center gap-12 py-4 sm:py-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-12"
    >
      <div>
        <h1
          id="home-heading"
          className="max-w-2xl text-[clamp(2.75rem,5.5vw,4.75rem)] leading-[1.08] tracking-[-0.045em]"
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
            Find a Doctor
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <Link
            to={ROUTES.DEPARTMENTS}
            className="inline-flex min-h-12 items-center justify-center rounded-control border border-control-border bg-surface px-6 py-3 font-semibold text-ink transition-colors hover:bg-primary-50"
          >
            Explore Departments
          </Link>
        </div>
      </div>

      <div aria-hidden="true" className="mx-auto w-full max-w-md lg:max-w-none">
        <svg viewBox="0 0 480 440" fill="none" className="h-auto w-full">
          <rect x="20" y="20" width="440" height="400" rx="180" className="fill-mint" />
          <circle cx="240" cy="220" r="150" className="stroke-primary-700/15" />
          <circle cx="240" cy="220" r="184" className="stroke-primary-700/15" strokeDasharray="3 10" />
          <rect x="126" y="106" width="228" height="228" rx="64" transform="rotate(-8 240 220)" className="fill-primary-700/10" />
          <rect x="130" y="100" width="220" height="228" rx="56" className="fill-surface stroke-line" />
          <path d="M218 153h44v44h44v44h-44v44h-44v-44h-44v-44h44v-44Z" className="fill-primary-700" />
          <path d="M34 305h54l14-21 18 42 18-21h28M321 124h25l12-18 16 36 12-18h60" className="stroke-primary-700" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="78" cy="137" r="8" className="fill-primary-700/25" />
          <circle cx="399" cy="306" r="12" className="fill-primary-700/25" />
          <circle cx="341" cy="373" r="5" className="fill-primary-700" />
        </svg>
      </div>
    </section>
    <HomeDepartments />
    </>
  )
}

export default Home
