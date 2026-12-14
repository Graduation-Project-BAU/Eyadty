import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'

export default function IconAction({ icon, label, accessibleLabel = label, danger = false, to, ...props }) {
  const id = useId()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const visible = (hovered || focused) && !dismissed
  useEffect(() => {
    if (!visible) return
    const dismiss = event => { if (event.key === 'Escape') setDismissed(true) }
    document.addEventListener('keydown', dismiss)
    return () => document.removeEventListener('keydown', dismiss)
  }, [visible])
  const Tag = to ? Link : 'button'
  return (
    <span className="relative inline-flex" onMouseEnter={() => { setHovered(true); setDismissed(false) }} onMouseLeave={() => setHovered(false)}>
      <Tag
        {...props}
        {...(to ? { to } : { type: 'button' })}
        aria-label={accessibleLabel}
        aria-describedby={visible ? id : undefined}
        onFocus={() => { setFocused(true); setDismissed(false) }}
        onBlur={() => setFocused(false)}
        className={`clinic-button inline-flex size-11 shrink-0 items-center justify-center rounded-control border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${danger ? 'border-danger/30 bg-danger/5 text-danger hover:bg-danger/10' : 'border-control-border bg-surface text-primary-800 hover:border-primary-700 hover:bg-primary-50'}`}
      >
        <Icon name={icon} className="size-5" />
      </Tag>
      {visible && <span id={id} role="tooltip" className="absolute start-0 bottom-full z-30 w-max max-w-56 pb-2 text-start"><span className="block rounded-lg bg-ink px-3 py-2 text-xs font-medium leading-relaxed text-surface shadow-panel">{label}</span></span>}
    </span>
  )
}
