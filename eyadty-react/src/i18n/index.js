import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '../locales/en.json' with { type: 'json' }
import ar from '../locales/ar.json' with { type: 'json' }
import { localizeClinicContent } from './clinicContent.js'
export { matchesClinicSearch } from './clinicContent.js'

export const messages = en
const messageKeys = new Map(Object.entries(en).map(([key, value]) => [value, key]))
const arabicMessageKeys = new Map(Object.entries(ar).map(([key, value]) => [value, key]))
const variableMessages = ['passwordLength', 'fieldRequired', 'fieldLength', 'fieldRange', 'invalidEmailField']
  .flatMap(key => [en, ar].map(catalog => {
    const names = []
    const escaped = catalog[key].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\\\{\\\{(\w+)\\\}\\\}/g, (_, name) => { names.push(name); return '(.+?)' })
    return { key, names, pattern: new RegExp(`^${escaped}$`) }
  }))
const storageKey = 'eyadty.language'

function savedLanguage() {
  try { return localStorage.getItem(storageKey) === 'ar' ? 'ar' : 'en' }
  catch { return 'en' }
}

export function applyLanguage(language) {
  if (typeof document === 'undefined') return
  const isArabic = language === 'ar'
  document.documentElement.lang = isArabic ? 'ar' : 'en'
  document.documentElement.dir = isArabic ? 'rtl' : 'ltr'
  const description = document.querySelector('meta[name="description"]')
  description?.setAttribute('content', i18n.t('metaDescription'))
  try { localStorage.setItem(storageKey, isArabic ? 'ar' : 'en') } catch { /* In-memory switching still works. */ }
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: savedLanguage(),
  fallbackLng: 'en',
  supportedLngs: ['ar', 'en'],
  initImmediate: false,
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})
i18n.on('languageChanged', applyLanguage)
applyLanguage(i18n.language)

export const t = (key, values) => i18n.t(key, values)
export const getLocale = () => i18n.language === 'ar' ? 'ar-JO' : 'en-GB'

// Shared navigation, status labels and form feedback keep their stable English
// values for API comparisons; only their presentation is localized.
export function translate(value) {
  if (Array.isArray(value)) return value.map(translate)
  if (typeof value !== 'string') return value
  const key = messageKeys.get(value) ?? arabicMessageKeys.get(value)
  if (key) return t(key)
  for (const entry of variableMessages) {
    const match = value.match(entry.pattern)
    if (match) return t(entry.key, Object.fromEntries(entry.names.map((name, index) => [name, translate(match[index + 1])])))
  }
  return localizeClinicContent(value, i18n.language)
}

export function translateError(value) {
  if (typeof value !== 'string') return ''
  if (i18n.language !== 'ar') return value
  const translated = translate(value)
  if (translated !== value || /[\u0600-\u06ff]/.test(value)) return translated
  // Identity can return several validation messages as one sentence list.
  const parts = value.match(/[^.!?]+[.!?]?/g) ?? []
  const localized = parts.map(part => translate(part.trim()))
  return localized.length && localized.every((part, index) => part !== parts[index].trim())
    ? localized.join(' ') : t('requestInvalid')
}

export default i18n
