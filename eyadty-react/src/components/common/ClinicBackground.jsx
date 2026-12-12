import { useEffect, useRef } from 'react'
import Icon from './Icon'
import './ClinicBackground.css'

export default function ClinicBackground() {
  const backgroundRef = useRef(null)

  useEffect(() => {
    const background = backgroundRef.current
    const canTrackPointer = window.matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)')
    let frame = 0

    function setOffset(x, y) {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        background.style.setProperty('--clinic-offset-x', `${x}px`)
        background.style.setProperty('--clinic-offset-y', `${y}px`)
      })
    }

    function followPointer(event) {
      if (!canTrackPointer.matches || event.pointerType !== 'mouse') return

      const x = (event.clientX / window.innerWidth - 0.5) * 36
      const y = (event.clientY / window.innerHeight - 0.5) * 36
      setOffset(x, y)
    }

    function resetOffset() {
      setOffset(0, 0)
    }

    function resetWhenPointerLeaves(event) {
      if (event.pointerType === 'mouse' && event.relatedTarget === null) resetOffset()
    }

    window.addEventListener('pointermove', followPointer, { passive: true })
    window.addEventListener('pointerout', resetWhenPointerLeaves, { passive: true })
    window.addEventListener('blur', resetOffset)
    canTrackPointer.addEventListener('change', resetOffset)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', followPointer)
      window.removeEventListener('pointerout', resetWhenPointerLeaves)
      window.removeEventListener('blur', resetOffset)
      canTrackPointer.removeEventListener('change', resetOffset)
    }
  }, [])

  return (
    <div ref={backgroundRef} className="clinic-background" aria-hidden="true">
      <div className="clinic-background__glows" />
      <div className="clinic-background__symbol clinic-background__symbol--cross">
        <Icon name="cross" strokeWidth="0.9" />
      </div>
      <div className="clinic-background__symbol clinic-background__symbol--shield">
        <Icon name="shield" strokeWidth="0.9" />
      </div>
      <div className="clinic-background__symbol clinic-background__symbol--calendar">
        <Icon name="calendar" strokeWidth="0.9" />
      </div>
      <div className="clinic-background__symbol clinic-background__symbol--pulse">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12h4l2.5-5 4.5 11 2.5-6H22" />
        </svg>
      </div>
    </div>
  )
}
