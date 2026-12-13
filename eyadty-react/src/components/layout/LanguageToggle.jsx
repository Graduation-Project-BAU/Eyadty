import { useTranslation } from 'react-i18next'

export default function LanguageToggle() {
  const { t, i18n } = useTranslation()
  const next = i18n.resolvedLanguage === 'ar' ? 'en' : 'ar'
  const label = t(next === 'ar' ? 'switchToArabic' : 'switchToEnglish')
  return (
    <button type="button" lang={next} dir={next === 'ar' ? 'rtl' : 'ltr'}
      aria-label={label} title={t('language')}
      onClick={() => i18n.changeLanguage(next)}
      className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control border border-line bg-surface px-3 text-sm font-semibold text-primary-800 transition-colors hover:border-control-border hover:bg-primary-50">
      {label}
    </button>
  )
}
