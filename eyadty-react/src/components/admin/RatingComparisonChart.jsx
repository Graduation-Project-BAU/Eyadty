import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js'
import { translate } from '../../i18n/index.js'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip)

export default function RatingComparisonChart({ doctors }) {
  const canvas = useRef(null)
  const { t, i18n } = useTranslation()
  useEffect(() => {
    const root = document.documentElement
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const number = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 2 })
    let chart
    function render() {
      chart?.destroy()
      const styles = getComputedStyle(root)
      const color = name => styles.getPropertyValue(name).trim()
      const rtl = i18n.language === 'ar'
      chart = new Chart(canvas.current, {
        type: 'bar',
        data: {
          labels: doctors.map(doctor => translate(doctor.fullName)),
          datasets: [{ label: t('adminRatingsAverage'), data: doctors.map(doctor => doctor.average),
            backgroundColor: color('--color-primary-700'), borderRadius: 6, maxBarThickness: 28 }],
        },
        options: {
          indexAxis: 'y', responsive: true, maintainAspectRatio: false,
          animation: motion.matches ? false : { duration: 250 },
          locale: i18n.language,
          font: { family: styles.fontFamily },
          scales: {
            x: { min: 0, max: 5, reverse: rtl, ticks: { stepSize: 1, color: color('--color-muted') }, grid: { color: color('--color-line') } },
            y: { position: rtl ? 'right' : 'left', ticks: { color: color('--color-ink'), font: { family: styles.fontFamily },
              callback(value) { const label = this.getLabelForValue(value); return label.length > 22 ? `${label.slice(0, 21)}…` : label } },
              grid: { display: false }, border: { display: false } },
          },
          plugins: { tooltip: { rtl, textDirection: rtl ? 'rtl' : 'ltr',
            callbacks: { label: context => `${t('adminRatingsAverage')}: ${number.format(context.raw)} / 5`,
              afterLabel: context => t('adminRatingsCountLabel', { count: doctors[context.dataIndex].count }) } } },
        },
      })
    }
    render()
    const theme = new MutationObserver(render)
    theme.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    motion.addEventListener('change', render)
    return () => { theme.disconnect(); motion.removeEventListener('change', render); chart?.destroy() }
  }, [doctors, i18n.language, t])
  return <div className="relative min-w-0" style={{ height: Math.max(240, doctors.length * 48 + 40) }}>
    <canvas ref={canvas} role="img" aria-label={t('adminRatingsComparisonAccessible')}>
      {t('adminRatingsChartAlternative')}
    </canvas>
  </div>
}
