import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Chart, DoughnutController, ArcElement, Tooltip } from 'chart.js'

Chart.register(DoughnutController, ArcElement, Tooltip)
const colors = ['#e8ad35', '#cadfcf', '#a6dbc6', '#67bca2', '#0f766e']

export default function RatingDistributionChart({ distribution, total }) {
  const canvas = useRef(null)
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.language)
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let chart
    function render() {
      chart?.destroy()
      const styles = getComputedStyle(document.documentElement)
      chart = new Chart(canvas.current, {
        type: 'doughnut',
        data: { labels: distribution.map(bucket => t('adminRatingsStarLabel', { count: bucket.stars })),
          datasets: [{ data: distribution.map(bucket => bucket.count), backgroundColor: colors,
            borderColor: styles.getPropertyValue('--color-surface').trim(), borderWidth: 3, hoverOffset: 5 }] },
        options: { responsive: true, maintainAspectRatio: false, cutout: '72%',
          animation: motion.matches ? false : { duration: 250 }, locale: i18n.language,
          plugins: { tooltip: { rtl: i18n.language === 'ar', textDirection: i18n.language === 'ar' ? 'rtl' : 'ltr',
            callbacks: { label: context => `${context.label}: ${new Intl.NumberFormat(i18n.language).format(context.raw)}` } } } },
      })
    }
    render()
    const theme = new MutationObserver(render)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    motion.addEventListener('change', render)
    return () => { theme.disconnect(); motion.removeEventListener('change', render); chart?.destroy() }
  }, [distribution, i18n.language, t])
  return <>
    <div className="relative mx-auto my-6 h-56 w-full max-w-64">
      <canvas ref={canvas} role="img" aria-label={t('adminRatingsDistributionAccessible')}>{t('adminRatingsDistributionAlternative')}</canvas>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <span className="text-3xl font-bold tabular-nums">{number.format(total)}</span>
        <span className="mt-1 text-sm text-muted">{t('adminRatingsTotal')}</span>
      </div>
    </div>
    <dl className="divide-y divide-line">{[...distribution].reverse().map(bucket => <div key={bucket.stars} className="flex items-center justify-between gap-3 py-2 text-sm">
      <dt className="flex items-center gap-2"><span aria-hidden="true" className="size-3 rounded-sm" style={{ backgroundColor: colors[bucket.stars - 1] }} />{t('adminRatingsStarLabel', { count: bucket.stars })}</dt>
      <dd className="font-semibold tabular-nums">{number.format(bucket.count)}</dd>
    </div>)}</dl>
  </>
}
