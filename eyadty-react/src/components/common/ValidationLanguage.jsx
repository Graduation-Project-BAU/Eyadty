import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

// Translate native constraint-validation feedback without changing form rules.
export default function ValidationLanguage() {
  const { t, i18n } = useTranslation()
  const managed = useRef(new Set())
  useEffect(() => {
    function localize(input) {
      if (!(input instanceof HTMLInputElement || input instanceof HTMLSelectElement || input instanceof HTMLTextAreaElement)) return
      input.setCustomValidity('')
      const validity = input.validity
      if (validity.valid) return
      const message = validity.valueMissing ? t('requiredField')
        : validity.typeMismatch ? t('validEmail')
          : validity.tooShort ? t('minimumLength', { count: input.minLength })
            : validity.patternMismatch ? input.title || t('patternInvalid')
              : validity.rangeOverflow || validity.rangeUnderflow ? t('valueRange') : t('validValue')
      input.setCustomValidity(message)
      managed.current.add(input)
    }
    function invalid(event) { localize(event.target) }
    function clear(event) {
      if (managed.current.has(event.target)) {
        event.target.setCustomValidity('')
        managed.current.delete(event.target)
      }
    }
    for (const input of managed.current) {
      if (input.isConnected) localize(input)
      else managed.current.delete(input)
    }
    document.addEventListener('invalid', invalid, true)
    document.addEventListener('input', clear, true)
    document.addEventListener('change', clear, true)
    return () => {
      document.removeEventListener('invalid', invalid, true)
      document.removeEventListener('input', clear, true)
      document.removeEventListener('change', clear, true)
    }
  }, [i18n.language, t])
  return null
}
