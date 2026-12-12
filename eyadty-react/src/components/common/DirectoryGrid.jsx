import { useEffect, useRef } from 'react'
import './Directory.css'

export default function DirectoryGrid({ children }) {
  const grid = useRef(null)

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('directory-result-entered')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.12 })

    for (const item of grid.current.children) {
      if (!item.classList.contains('directory-result-entered')) observer.observe(item)
    }

    return () => observer.disconnect()
  }, [children])

  return <ul ref={grid} className="directory-grid grid gap-4 md:grid-cols-2 lg:grid-cols-3">{children}</ul>
}
