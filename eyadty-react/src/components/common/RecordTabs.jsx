import { messages, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
export default function RecordTabs({ id, label, items, value, onChange }) {
  const { i18n } = useTranslation()
  function move(event, index) {
    const keys = ['ArrowLeft', 'ArrowRight', messages.home, 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const forward = i18n.language === 'ar' ? 'ArrowLeft' : 'ArrowRight'
    const next = event.key === "Home" ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === forward ? 1 : -1) + items.length) % items.length
    onChange(items[next].value)
    event.currentTarget.parentElement.querySelectorAll('[role="tab"]')[next]?.focus()
  }
  return <div role="tablist" aria-label={translate(label)} className="mb-6 flex gap-2 overflow-x-auto border-b border-line pb-3">
    {items.map((item, index) => <button key={item.value} type="button" id={`${id}-${item.value}-tab`} role="tab" aria-selected={value === item.value} aria-controls={`${id}-${item.value}-panel`} tabIndex={value === item.value ? 0 : -1} onClick={() => onChange(item.value)} onKeyDown={event => move(event, index)} className={`flex min-h-11 shrink-0 items-center gap-3 rounded-control px-4 py-2 text-sm font-semibold transition-colors ${value === item.value ? 'bg-mint text-primary-800' : 'text-muted hover:bg-primary-50'}`}>{translate(item.label)}{item.count != null ? <span className="rounded-md bg-surface px-2 py-0.5 text-xs text-primary-800">{translate(item.count)}</span> : null}</button>)}
  </div>
}
