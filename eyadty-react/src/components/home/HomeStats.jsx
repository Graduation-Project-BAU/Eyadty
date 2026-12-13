import { getLocale } from '../../i18n/index.js'
import { t, translate, messages } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useRef, useState } from 'react'
import { useGetDepartmentsQuery } from '../../store/api/departmentsApi'
import { useGetDoctorsQuery } from '../../store/api/doctorsApi'

const reducedMotion = '(prefers-reduced-motion: reduce)'
const number = { format: value => new Intl.NumberFormat(getLocale()).format(value) }

function CountUpStats({ stats }) {
  useTranslation()
  const section = useRef(null)
  const [progress, setProgress] = useState(() =>
    window.matchMedia(reducedMotion).matches || !('IntersectionObserver' in window) ? 1 : 0,
  )

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const motion = window.matchMedia(reducedMotion)
    if (motion.matches) return

    let frame = 0
    let startedAt
    function tick(now) {
      startedAt ??= now
      const elapsed = Math.min((now - startedAt) / 700, 1)
      setProgress(1 - (1 - elapsed) ** 3)
      if (elapsed < 1) frame = window.requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      frame = window.requestAnimationFrame(tick)
    }, { threshold: 0.25 })

    function stopForReducedMotion(event) {
      if (!event.matches) return
      observer.disconnect()
      window.cancelAnimationFrame(frame)
      setProgress(1)
    }

    observer.observe(section.current)
    motion.addEventListener('change', stopForReducedMotion)
    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(frame)
      motion.removeEventListener('change', stopForReducedMotion)
    }
  }, [])

  return (
    <section ref={section} aria-label={t('eyadtyAtAGlance')} className="rounded-panel border border-line bg-surface px-4 py-4 sm:px-6">
      <dl className="flex flex-wrap items-center gap-x-8 gap-y-3 sm:gap-x-12">
        {stats.map(({ label, value }) => (
          <div key={label} data-home-reveal={label === "Departments" ? '0' : '1'} className="flex items-baseline gap-2.5">
            <dt className="order-2 text-sm font-medium text-muted">{translate(label)}</dt>
            <dd className="order-1 text-2xl font-bold tabular-nums leading-none text-primary-800 sm:text-3xl">
              <span aria-hidden="true">{translate(number.format(Math.round(value * progress)))}</span>
              <span className="sr-only">{translate(number.format(value))}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default function HomeStats() {
  useTranslation()
  const departments = useGetDepartmentsQuery()
  const doctors = useGetDoctorsQuery()
  const stats = [
    { label: messages.departments, value: departments.isError ? 0 : departments.currentData?.length ?? 0 },
    { label: messages.activeDoctors, value: doctors.isError ? 0 : doctors.currentData?.filter(doctor => doctor.isActive).length ?? 0 },
  ].filter(stat => stat.value > 0)

  return stats.length > 0 ? <CountUpStats stats={stats} /> : null
}
