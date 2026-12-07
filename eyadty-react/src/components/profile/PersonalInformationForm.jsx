import { useState } from "react";

const inputClass = "min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-4 py-3 text-ink placeholder:text-muted";

function PersonalInformationForm({ profile, onSave }) {
  const [draft, setDraft] = useState(profile);
  const [feedback, setFeedback] = useState("");
  const [maxDateOfBirth] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setDraft(previous => ({ ...previous, [name]: value }));
    setFeedback("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const updatedProfile = { ...draft, fullName: draft.fullName.trim(), email: draft.email.trim() };
    onSave(updatedProfile);
    setDraft(updatedProfile);
    setFeedback("Sample profile updated for this preview. No account data was saved.");
  }

  function handleReset(event) {
    event.preventDefault();
    setDraft(profile);
    setFeedback("");
  }

  return (
    <section aria-labelledby="personal-information-heading" className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
      <h2 id="personal-information-heading">Personal information</h2>
      <p className="mt-2 text-muted">Keep your account details up to date.</p>

      <form onSubmit={handleSubmit} onReset={handleReset} className="mt-6">
        <div className="space-y-5">
          <div>
            <label htmlFor="profile-full-name" className="mb-2 block text-sm font-semibold">Full name</label>
            <input id="profile-full-name" name="fullName" type="text" autoComplete="name" required maxLength={150} pattern=".*\S.*" value={draft.fullName} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label htmlFor="profile-email" className="mb-2 block text-sm font-semibold">Email address</label>
            <input id="profile-email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={256} value={draft.email} onChange={handleChange} className={inputClass} />
          </div>
          <div className="sm:w-1/2 sm:pr-3">
            <label htmlFor="profile-date-of-birth" className="mb-2 block text-sm font-semibold">Date of birth</label>
            <input id="profile-date-of-birth" name="dateOfBirth" type="date" autoComplete="bday" required max={maxDateOfBirth} value={draft.dateOfBirth} onChange={handleChange} className={inputClass} />
          </div>
        </div>

        <div role="status" aria-atomic="true">
          {feedback ? <p className="mt-5 rounded-control bg-primary-50 p-4 text-sm text-primary-800">{feedback}</p> : null}
        </div>
        <div className="mt-6 flex flex-col-reverse justify-end gap-3 border-t border-line pt-5 sm:flex-row">
          <button type="reset" className="min-h-12 rounded-control border border-control-border px-5 py-3 font-semibold text-primary-800 transition-colors hover:bg-primary-50 motion-reduce:transition-none">Reset</button>
          <button type="submit" className="min-h-12 rounded-control bg-primary-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-800 motion-reduce:transition-none">Save changes</button>
        </div>
      </form>
    </section>
  );
}

export default PersonalInformationForm;
