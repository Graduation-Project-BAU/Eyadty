import { useEffect, useLayoutEffect, useState } from 'react'
import Icon from '../common/Icon'

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  )
  const isDark = theme === 'dark'
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    const themeColor = getComputedStyle(root).getPropertyValue('--color-canvas').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor)
  }, [theme])

  useEffect(() => {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
    function followSystem(event) {
      if (document.documentElement.dataset.themePreference !== 'manual') {
        setTheme(event.matches ? 'dark' : 'light')
      }
    }

    systemTheme.addEventListener('change', followSystem)
    return () => systemTheme.removeEventListener('change', followSystem)
  }, [])

  function toggleTheme() {
    const nextTheme = isDark ? 'light' : 'dark'
    document.documentElement.dataset.themePreference = 'manual'
    setTheme(nextTheme)
    try {
      localStorage.setItem('eyadty.theme', nextTheme)
    } catch {
      // The current page can still change theme when storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-primary-800 transition-colors hover:border-control-border hover:bg-primary-50"
    >
      <Icon name={isDark ? 'sun' : 'moon'} className="size-5" />
    </button>
  )
}
