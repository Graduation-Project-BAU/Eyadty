import { t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useBeforeUnload, useBlocker } from 'react-router-dom'
import ConfirmDialog from './ConfirmDialog'

export default function UnsavedChangesGuard({ dirty, pending = false }) {
  useTranslation()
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
  return blocker.state === 'blocked' ? <ConfirmDialog title={t('leaveWithoutSaving')} confirmLabel={t('discardAndLeave')} pending={pending} onConfirm={() => blocker.proceed()} onClose={() => blocker.reset()}><p>{t('youHaveChangesThatHaveNotBeenSaved')}</p></ConfirmDialog> : null
}
