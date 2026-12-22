import { messages, translate, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import nursing from '../../assets/home/nursing-720.webp'
import examination from '../../assets/home/examination-720.webp'
import facilities from '../../assets/home/facilities-720.webp'
import visitPoster from '../../assets/home/clinic-visit-poster.webp'
import visitVideo from '../../assets/home/clinic-visit.mp4'
import { ROUTES } from '../../utility/constants'
import Icon from '../common/Icon'

const steps = [
  [messages.beforeYourAppointment, messages.writeDownTheQuestionsYouWantToAsk],
  [messages.findYourDepartment, messages.theDepartmentDirectoryShowsEachSpecialtyAndIts],
  [messages.checkYourDoctorsHours, messages.openTheDoctorsProfileForWorkingHoursAnd],
]

const photographs = [
  { src: nursing, alt: messages.nursingAlt, position: '50% 40%' },
  { src: examination, alt: messages.examinationAlt, position: '50% 45%' },
  { src: facilities, alt: messages.facilitiesAlt, position: '50% 58%' },
]

const motionPreference = '(prefers-reduced-motion: reduce)'
const videoDescription = messages.illustrativeFootageOfADoctorSpeakingWithA

function VisitVideo() {
  useTranslation()
  const video = useRef(null)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionPreference).matches)
  const [showPoster, setShowPoster] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia(motionPreference)
    const update = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (reducedMotion) return
    const element = video.current
    let active = true

    function resume() {
      if (document.hidden || !element.paused || element.error) return
      element.play().catch(error => {
        if (active && error.name !== 'AbortError') setShowPoster(true)
      })
    }

    resume()
    element.addEventListener('canplay', resume)
    document.addEventListener('visibilitychange', resume)
    window.addEventListener('pageshow', resume)
    return () => {
      active = false
      element.removeEventListener('canplay', resume)
      document.removeEventListener('visibilitychange', resume)
      window.removeEventListener('pageshow', resume)
    }
  }, [reducedMotion])

  return (
    <figure>
      <div data-home-reveal="1" className="relative aspect-video overflow-hidden rounded-panel border border-line bg-surface">
        {!reducedMotion && (
          <video
            ref={video}
            src={visitVideo}
            poster={visitPoster}
            aria-hidden="true"
            className="h-full w-full object-cover"
            width="1280"
            height="720"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setShowPoster(true)}
            onPlaying={() => setShowPoster(false)}
          />
        )}
        {(reducedMotion || showPoster) && <img src={visitPoster} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      </div>
      <figcaption data-home-reveal="2" className="mt-2 text-xs text-muted">{translate(videoDescription)}</figcaption>
    </figure>
  )
}

export default function HomeVisit() {
  useTranslation()
  return (
    <section aria-labelledby="home-visit-heading" className="border-t border-line pt-7 sm:pt-9">
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.18fr)] md:gap-8 lg:gap-12">
        <div>
          <h2 data-home-reveal id="home-visit-heading" className="text-3xl sm:text-4xl">{t('planYourVisit')}</h2>
          <ol className="mt-4 space-y-3">
            {steps.map(([title, description], index) => (
              <li key={title} data-home-reveal={index + 1} className="flex items-start gap-3">
                <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-control bg-mint text-sm font-semibold text-primary-800">{translate(index + 1)}</span>
                <div>
                  <h3 className="text-sm font-semibold">{translate(title)}</h3>
                  <p className="text-sm text-muted">{translate(description)}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link to="/location" className="home-interactive mt-4 flex min-h-11 items-center gap-2 font-semibold text-primary-800 underline-offset-4 hover:underline">{t('locationTitle')}<Icon name="arrow" className="size-4" /></Link>
          <Link data-home-reveal="1" to={ROUTES.DOCTORS} className="home-interactive mt-4 inline-flex min-h-11 items-center gap-2 rounded-control pe-2 font-semibold text-primary-800 underline-offset-4 hover:underline">{t('findADoctorAndCheckAvailability')}<Icon name="arrow" className="size-4" />
          </Link>
        </div>
        <VisitVideo />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {photographs.map(({ src, alt, position }, index) => (
          <img
            key={src}
            data-home-reveal={index}
            src={src}
            alt={translate(alt)}
            width="720"
            height="480"
            loading="lazy"
            decoding="async"
            className="aspect-video w-full rounded-control border border-line object-cover"
            style={{ objectPosition: position }}
          />
        ))}
      </div>
    </section>
  )
}
