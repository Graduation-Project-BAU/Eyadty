import { t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import ConfirmDialog from '../common/ConfirmDialog'
import { dangerClass } from '../../utility/styles'

export default function DeleteAccountControl({ user, ownAccount, disabled, pending, error, onReset, onDelete }) {
  useTranslation()
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="mt-6 border-t border-line pt-6">
      <h3 className="font-semibold">{t('deleteAccount')}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{t('permanentlyRemoveThisSignInAccountAndIts')}</p>
      {ownAccount ? <p className="mt-3 text-sm text-muted">{t('youCannotDeleteYourOwnAdministratorAccount')}</p> : null}
      <button type="button" className={`${dangerClass} mt-4 w-full`} disabled={disabled || pending || ownAccount} onClick={() => { onReset(); setConfirming(true) }}>{t('deleteAccount')}</button>
      {confirming ? (
        <ConfirmDialog title={t('permanentlyDeleteThisAccount')} confirmLabel={t('deleteAccount')} confirmClassName={dangerClass} pending={pending} error={error} errorFallback={t('theAccountCouldNotBeDeletedPleaseTry')} onClose={() => setConfirming(false)} onConfirm={onDelete}>
          <p className="font-semibold break-words">{translate(user.fullName)}</p>
          <p className="break-words text-muted">{user.email}</p>
          <p>{t('thisPermanentlyDeletesTheAccountAndItsProfile')}</p>
          <p>{t('ifThisAccountHasAppointmentsOrClinicalRecords')}</p>
        </ConfirmDialog>
      ) : null}
    </div>
  )
}
