import { useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useBeforeUnload, useBlocker } from 'react-router-dom'
import ConfirmDialog from './ConfirmDialog'

export default function UnsavedChangesGuard({ dirty, pending = false }) {
  const authenticated = useSelector(state => Boolean(state.auth.token))
  const active = authenticated && (dirty || pending)
  const blocker = useBlocker(({ currentLocation, nextLocation }) => active && currentLocation.pathname !== nextLocation.pathname)
  useBeforeUnload(useCallback(event => {
    if (!active) return
    event.preventDefault()
    event.returnValue = ''
  }, [active]))
  useEffect(() => {
    if (blocker.state === 'blocked' && !active) blocker.proceed()
  }, [active, blocker])
  return blocker.state === 'blocked' ? <ConfirmDialog title="Leave without saving?" confirmLabel="Discard and leave" pending={pending} onConfirm={() => blocker.proceed()} onClose={() => blocker.reset()}><p>You have changes that have not been saved. Go back to finish saving, or discard them and leave this page.</p></ConfirmDialog> : null
}
