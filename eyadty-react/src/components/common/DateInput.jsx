import Icon from './Icon'
import { useTranslation } from 'react-i18next'

// Keep the native picker and date constraints; draw a stable empty state because
// iOS can render its localized date segments backwards or leave them blank.
export default function DateInput({ className = '', value, ...props }) {
  const { t } = useTranslation()
  return (
    <span className="relative block min-w-0 max-w-full">
      <input
        {...props}
        type="date"
        dir="ltr"
        value={value}
        data-empty={!value}
        className={`clinic-date-input ${className}`}
        style={{ color: value ? undefined : 'transparent' }}
      />
      {!value && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex min-w-0 items-center justify-between gap-2 px-4 text-muted">
          <span className="truncate text-sm">{t('selectDate')}</span>
          <Icon name="calendar" className="size-5" />
        </span>
      )}
    </span>
  )
}
