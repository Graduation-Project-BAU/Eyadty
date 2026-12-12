import { useState } from 'react'
import ConfirmDialog from '../common/ConfirmDialog'
import { dangerClass } from '../../utility/styles'

export default function DeleteAccountControl({ user, ownAccount, disabled, pending, error, onReset, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="mt-6 border-t border-line pt-6">
      <h3 className="font-semibold">Delete account</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">Permanently remove this sign-in account and its patient or doctor profile. Accounts with appointments or clinical records cannot be deleted.</p>
      {ownAccount ? <p className="mt-3 text-sm text-muted">You cannot delete your own administrator account.</p> : null}
      <button type="button" className={`${dangerClass} mt-4 w-full`} disabled={disabled || pending || ownAccount} onClick={() => { onReset(); setConfirming(true) }}>Delete account</button>
      {confirming ? (
        <ConfirmDialog title="Permanently delete this account?" confirmLabel="Delete account" confirmClassName={dangerClass} pending={pending} error={error} errorFallback="The account could not be deleted. Please try again." onClose={() => setConfirming(false)} onConfirm={onDelete}>
          <p className="font-semibold break-words">{user.fullName}</p>
          <p className="break-words text-muted">{user.email}</p>
          <p>This permanently deletes the account and its profile, ends its sessions, and removes any doctor working hours. This cannot be undone.</p>
          <p>If this account has appointments or clinical records, deletion will be refused. You can disable its sign-in access instead.</p>
        </ConfirmDialog>
      ) : null}
    </div>
  )
}
