import { useState } from "react";
import { Link } from "react-router-dom";
import VisitCard from "../../components/visits/VisitCard";
import { ROUTES } from "../../utility/constants";

// Fictional records for the design preview, not a patient's medical history.
const sampleVisits = [
  {
    id: 1, initials: "LH", doctorName: "Dr. Lina Haddad", specialty: "Pediatrician", department: "Pediatrics",
    date: "2026-11-26", dateLabel: "26 Nov 2026", time: "09:00", timeLabel: "09:00 AM",
    reason: "Routine check-up", diagnosis: "Routine health assessment",
    notes: "A routine assessment was completed and the visit findings were discussed.", hasPrescription: true,
  },
  {
    id: 2, initials: "SA", doctorName: "Dr. Sara Ahmad", specialty: "Dermatologist", department: "Dermatology",
    date: "2026-11-12", dateLabel: "12 Nov 2026", time: "11:00", timeLabel: "11:00 AM",
    reason: "Skin consultation", diagnosis: "Skin health assessment",
    notes: "The skin assessment was completed and the findings were documented during the consultation.", hasPrescription: true,
  },
  {
    id: 3, initials: "OK", doctorName: "Dr. Omar Khalil", specialty: "Cardiologist", department: "Cardiology",
    date: "2026-10-29", dateLabel: "29 Oct 2026", time: "10:30", timeLabel: "10:30 AM",
    reason: "Follow-up consultation", diagnosis: "Cardiovascular health review",
    notes: "The previous visit was reviewed and the consultation findings were recorded.", hasPrescription: false,
  },
];

const departments = [...new Set(sampleVisits.map(visit => visit.department))];
const controlClass = "min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface py-3 text-base text-ink placeholder:text-muted";

function MyVisits() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const searchTerm = search.trim().toLowerCase();
  const visits = sampleVisits.filter(visit => visit.doctorName.toLowerCase().includes(searchTerm)
    && (!department || visit.department === department))
    .sort((first, second) => sortOrder === "newest" ? second.date.localeCompare(first.date) : first.date.localeCompare(second.date));

  function clearFilters() {
    setSearch("");
    setDepartment("");
    setSortOrder("newest");
  }

  return (
    <section aria-labelledby="my-visits-heading">
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <h1 id="my-visits-heading">My visits</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">Review your visit history and notes from your care team.</p>
          <p className="mt-3 text-sm text-muted">Sample visits · Preview only</p>
        </div>
        <Link to={ROUTES.MY_APPOINTMENTS} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-control border border-primary-700 bg-surface px-5 py-3 font-semibold text-primary-800 transition-colors hover:bg-primary-50 motion-reduce:transition-none">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-5"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 11h18" /></svg>
          My appointments
        </Link>
      </div>

      <div role="search" aria-label="Filter visits" className="mt-8 grid gap-5 rounded-panel border border-line bg-surface p-6 shadow-panel sm:grid-cols-2 sm:p-7">
        <div className="min-w-0">
          <label htmlFor="visit-search" className="mb-2 block text-sm font-semibold">Search visits</label>
          <div className="relative">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
            <input id="visit-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by doctor name…" className={`${controlClass} pr-4 pl-12`} />
          </div>
        </div>
        <div className="min-w-0">
          <label htmlFor="visit-department" className="mb-2 block text-sm font-semibold">Department</label>
          <select id="visit-department" value={department} onChange={event => setDepartment(event.target.value)} className={`${controlClass} px-4`}>
            <option value="">All departments</option>
            {departments.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <p role="status" className="text-lg font-semibold">{visits.length} {visits.length === 1 ? "visit" : "visits"} found</p>
        <div>
          <label htmlFor="visit-sort" className="sr-only">Sort visits by date</label>
          <select id="visit-sort" value={sortOrder} onChange={event => setSortOrder(event.target.value)} className="min-h-11 rounded-control border border-control-border bg-surface px-4 py-2 text-sm text-ink">
            <option value="newest">Most recent first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      {visits.length ? (
        <ul className="mt-5 space-y-5">
          {visits.map(visit => <li key={visit.id}><VisitCard visit={visit} initiallyExpanded={visit.id === 1} /></li>)}
        </ul>
      ) : (
        <div className="mt-5 rounded-panel border border-line bg-surface px-6 py-12 text-center shadow-panel sm:py-16">
          <h2 className="text-xl">No matching visits</h2>
          <p className="mt-3 text-muted">Try another doctor name or choose a different department.</p>
          <button type="button" onClick={clearFilters} className="mt-6 min-h-11 rounded-control border border-control-border px-5 py-2 font-semibold text-primary-800 hover:bg-primary-50">Clear filters</button>
        </div>
      )}
    </section>
  );
}

export default MyVisits;
