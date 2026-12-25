import { t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import consultationLarge from '../../assets/home/consultation-1440.webp'
import consultationSmall from '../../assets/home/consultation-720.webp'
import HomeDepartments from '../../components/home/HomeDepartments'
import HomeTopDoctors from '../../components/home/HomeTopDoctors'
import HomeArticles from '../../components/home/HomeArticles'
import HomeFaq from '../../components/home/HomeFaq'
import HomeStats from '../../components/home/HomeStats'
import HomeVisit from '../../components/home/HomeVisit'
import Icon from '../../components/common/Icon'
import { ROUTES } from '../../utility/constants'
import './Home.css'

function Home() {
  useTranslation()
  const home = useRef(null)

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const root = home.current
    const selector = '[data-home-reveal]:not(.home-section-revealed)'

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('home-section-revealed')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.08 })

    function observeWithin(element) {
      if (element.matches(selector)) observer.observe(element)
      element.querySelectorAll(selector).forEach(target => observer.observe(target))
    }

    observeWithin(root)
    const changes = new MutationObserver(records => {
      for (const { addedNodes, removedNodes } of records) {
        for (const node of removedNodes) {
          if (!(node instanceof HTMLElement)) continue
          observer.unobserve(node)
          node.querySelectorAll(selector).forEach(target => observer.unobserve(target))
        }
        for (const node of addedNodes) {
          if (node instanceof HTMLElement && root.contains(node)) observeWithin(node)
        }
      }
    })
    changes.observe(root, { childList: true, subtree: true })
    return () => {
      changes.disconnect()
      observer.disconnect()
    }
  }, [])

  return (
    <div ref={home} className="clinic-home space-y-9 sm:space-y-11">
      <section aria-labelledby="home-heading" className="grid items-center gap-5 md:grid-cols-2 md:gap-7 lg:gap-12">
        <div>
          <h1 data-home-reveal id="home-heading" className="text-[clamp(2.5rem,4.8vw,4.25rem)] leading-[1.08] tracking-[-0.045em]">{t('yourHealth')}<br />
            <span className="text-primary-700">{t('aSimplerJourney')}</span>
          </h1>
          <p data-home-reveal="1" className="mt-4 max-w-md text-base leading-relaxed text-muted lg:text-lg">{t('findADoctorChooseAnAppointmentTimeAnd')}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link data-home-reveal="2" to={ROUTES.DOCTORS} className="home-interactive inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-action px-4 py-2 text-sm font-semibold text-on-action hover:bg-action-hover sm:px-5">
              <Icon name="calendar" className="size-4" />{t('bookAnAppointment')}<Icon name="arrow" className="size-4" />
            </Link>
            <Link data-home-reveal="3" to={ROUTES.DEPARTMENTS} className="home-interactive inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-control-border bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-primary-50 sm:px-5">
              <Icon name="grid" className="size-4" />{t('exploreDepartments')}</Link>
          </div>
        </div>
        <img
          data-home-reveal="1"
          src={consultationSmall}
          srcSet={`${consultationSmall} 720w, ${consultationLarge} 1440w`}
          sizes="(min-width: 1280px) 590px, (min-width: 768px) 47vw, calc(100vw - 40px)"
          width="1440"
          height="960"
          alt={t('heroAlt')}
          className="aspect-video w-full rounded-panel border border-line object-cover object-[50%_48%] md:aspect-[5/3] lg:aspect-video"
          fetchPriority="high"
        />
      </section>

      <HomeStats />
      <HomeDepartments />
      <HomeTopDoctors />
      <HomeVisit />
      <HomeArticles />
      <HomeFaq />
      <section aria-labelledby="home-booking-heading" className="flex flex-wrap items-center justify-between gap-4 rounded-panel border border-line bg-mint px-5 py-6 sm:px-8 sm:py-8">
        <div>
          <h2 data-home-reveal id="home-booking-heading" className="text-2xl sm:text-3xl">{t('readyToBookAVisit')}</h2>
          <p data-home-reveal="1" className="mt-2 text-muted">{t('findADoctorAndChooseAnAvailableAppointment')}</p>
        </div>
        <Link data-home-reveal="2" to={ROUTES.DOCTORS} className="home-interactive inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-action px-5 py-2.5 text-sm font-semibold text-on-action hover:bg-action-hover">
          <Icon name="calendar" className="size-4" /> {t('bookAnAppointment')} <Icon name="arrow" className="size-4" />
        </Link>
      </section>
    </div>
  )
}

export default Home
