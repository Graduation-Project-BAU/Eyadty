import { useState } from "react";
import { Link } from "react-router-dom";
import PrescriptionCard from "../../components/prescriptions/PrescriptionCard";
import { samplePrescriptions } from "../../data/samplePrescriptions";
import { sampleVisits } from "../../data/sampleVisits";
import { ROUTES } from "../../utility/constants";

const records = samplePrescriptions.map(prescription => ({ prescription, visit: sampleVisits.find(visit => visit.id === prescription.visitId) }));
const departments = [...new Set(records.map(record => record.visit.department))];
const controlClass = "min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-4 py-3 text-base text-ink placeholder:text-muted";

function MyPrescriptions() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const searchTerm = search.trim().toLowerCase();
  const prescriptions = records.filter(({ prescription, visit }) =>
    (visit.doctorName.toLowerCase().includes(searchTerm) || prescription.id.toLowerCase().includes(searchTerm))
    && (!department || visit.department === department))
    .sort((first, second) => sortOrder === "newest" ? second.visit.date.localeCompare(first.visit.date) : first.visit.date.localeCompare(second.visit.date));

  function clearFilters() {
    setSearch("");
    setDepartment("");
    setSortOrder("newest");
  }

  return (
    <section aria-labelledby="prescriptions-heading">
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <h1 id="prescriptions-heading">My prescriptions</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">Find your prescriptions and review the details from each visit.</p>
          <p className="mt-3 text-sm text-muted">Sample prescriptions · Fictional medication details</p>
        </div>
        <Link to={ROUTES.MY_VISITS} className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-control border border-primary-700 bg-surface px-5 py-3 font-semibold text-primary-800 transition-colors hover:bg-primary-50 motion-reduce:transition-none">My visits</Link>
      </div>
      <div role="search" aria-label="Filter prescriptions" className="mt-8 grid gap-5 rounded-panel border border-line bg-surface p-6 shadow-panel sm:grid-cols-2 sm:p-7">
        <div className="min-w-0">
          <label htmlFor="prescription-search" className="mb-2 block text-sm font-semibold">Search prescriptions</label>
          <input id="prescription-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by doctor or prescription ID…" className={controlClass} />
        </div>
        <div className="min-w-0">
          <label htmlFor="prescription-department" className="mb-2 block text-sm font-semibold">Department</label>
          <select id="prescription-department" value={department} onChange={event => setDepartment(event.target.value)} className={controlClass}>
            <option value="">All departments</option>
            {departments.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <p role="status" className="text-lg font-semibold">{prescriptions.length} {prescriptions.length === 1 ? "prescription" : "prescriptions"} found</p>
        <div>
          <label htmlFor="prescription-sort" className="sr-only">Sort prescriptions by date</label>
          <select id="prescription-sort" value={sortOrder} onChange={event => setSortOrder(event.target.value)} className="min-h-11 rounded-control border border-control-border bg-surface px-4 py-2 text-sm text-ink">
            <option value="newest">Most recent first</option><option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>
      {prescriptions.length ? (
        <ul className="mt-5 space-y-5">{prescriptions.map(({ prescription, visit }) => <li key={prescription.id}><PrescriptionCard prescription={prescription} visit={visit} /></li>)}</ul>
      ) : (
        <div className="mt-5 rounded-panel border border-line bg-surface px-6 py-12 text-center shadow-panel sm:py-16">
          <h2 className="text-xl">No matching prescriptions</h2>
          <p className="mt-3 text-muted">Try another doctor or prescription ID, or choose a different department.</p>
          <button type="button" onClick={clearFilters} className="mt-6 min-h-11 rounded-control border border-control-border px-5 py-2 font-semibold text-primary-800 hover:bg-primary-50">Clear filters</button>
        </div>
      )}
    </section>
  );
}

export default MyPrescriptions;
