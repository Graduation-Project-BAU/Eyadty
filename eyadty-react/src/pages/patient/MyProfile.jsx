import { useState } from "react";
import { Link } from "react-router-dom";
import PersonalInformationForm from "../../components/profile/PersonalInformationForm";
import ChangePasswordForm from "../../components/profile/ChangePasswordForm";
import { ROUTES } from "../../utility/constants";

const sampleProfile = {
  fullName: "Alex Parker",
  email: "alex.parker@example.com",
  dateOfBirth: "1995-05-15",
};

function MyProfile() {
  const [profile, setProfile] = useState(sampleProfile);
  const initials = profile.fullName.split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join("").toUpperCase();

  return (
    <section aria-labelledby="profile-heading">
      <h1 id="profile-heading">My profile</h1>
      <p className="mt-4 text-lg text-muted">Manage your personal details and account settings.</p>
      <p className="mt-3 text-sm text-muted">Sample account · Preview only · Changes reset when you leave or reload this page.</p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside aria-label="Account summary" className="min-w-0 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
          <div className="text-center">
            <span aria-hidden="true" className="mx-auto flex size-28 items-center justify-center rounded-full bg-mint text-4xl font-semibold text-primary-800">{initials}</span>
            <h2 className="mt-5 break-words">{profile.fullName}</h2>
            <p className="mt-2 break-words text-sm text-muted">{profile.email}</p>
            <p className="mt-2 text-sm font-medium text-primary-700">Patient account</p>
          </div>

          <Link to={ROUTES.MY_APPOINTMENTS} className="mt-6 flex min-h-12 items-center gap-3 border-t border-line pt-5 font-semibold text-primary-800 underline-offset-4 hover:underline">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 11h18" /></svg>
            My appointments
          </Link>
          <button type="button" disabled aria-describedby="profile-sign-out-help" className="mt-6 min-h-12 w-full cursor-not-allowed rounded-control border border-control-border px-5 py-3 font-semibold text-primary-800">Sign out</button>
          <p id="profile-sign-out-help" className="mt-3 text-sm text-muted">Sign out is unavailable in this preview.</p>
        </aside>

        <div className="min-w-0 space-y-6">
          <PersonalInformationForm profile={profile} onSave={setProfile} />
          <ChangePasswordForm />
        </div>
      </div>
    </section>
  );
}

export default MyProfile;
