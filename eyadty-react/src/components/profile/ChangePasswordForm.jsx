import { useRef, useState } from "react";

const inputClass = "min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-4 py-3 text-ink";

function ChangePasswordForm() {
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const confirmationRef = useRef(null);

  function handleChange() {
    setError("");
    setFeedback("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (fields.get("newPassword") !== fields.get("confirmPassword")) {
      setError("Passwords do not match.");
      confirmationRef.current.focus();
      return;
    }
    // Design preview only: do not verify, transmit, or persist passwords.
    event.currentTarget.reset();
    setError("");
    setFeedback("Password update preview complete. Your password was not changed.");
  }

  return (
    <section aria-labelledby="change-password-heading" className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
      <h2 id="change-password-heading">Change password</h2>
      <p className="mt-2 text-muted">Choose a new password for your account.</p>

      <form onSubmit={handleSubmit} onChange={handleChange} className="mt-6">
        <div>
          <label htmlFor="profile-current-password" className="mb-2 block text-sm font-semibold">Current password</label>
          <input id="profile-current-password" name="currentPassword" type="password" autoComplete="current-password" required className={inputClass} />
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="profile-new-password" className="mb-2 block text-sm font-semibold">New password</label>
            <input id="profile-new-password" name="newPassword" type="password" autoComplete="new-password" required minLength={6} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{6,}" title="Use at least 6 characters, including uppercase and lowercase letters, a number, and a symbol." aria-describedby="profile-password-help" className={inputClass} />
          </div>
          <div className="min-w-0">
            <label htmlFor="profile-confirm-password" className="mb-2 block text-sm font-semibold">Confirm new password</label>
            <input ref={confirmationRef} id="profile-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={6} aria-invalid={Boolean(error)} aria-describedby={error ? "profile-password-error" : undefined} className={inputClass} />
          </div>
        </div>
        <p id="profile-password-help" className="mt-3 text-sm text-muted">At least 6 characters, including uppercase and lowercase letters, a number, and a symbol.</p>
        {error ? <p id="profile-password-error" role="alert" className="mt-4 text-sm text-danger">{error}</p> : null}
        <div role="status" aria-atomic="true">
          {feedback ? <p className="mt-5 rounded-control bg-primary-50 p-4 text-sm text-primary-800">{feedback}</p> : null}
        </div>
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-line pt-5 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">Preview only. Your password will not be changed.</p>
          <button type="submit" className="min-h-12 w-full shrink-0 rounded-control bg-primary-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-800 motion-reduce:transition-none sm:w-auto">Update password</button>
        </div>
      </form>
    </section>
  );
}

export default ChangePasswordForm;
