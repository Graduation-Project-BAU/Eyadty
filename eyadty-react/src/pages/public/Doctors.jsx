import { useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../utility/constants";
// Sample content for the directory design. No API calls or booking actions.
const sampleDoctors = [
  {
    id: 1,
    initials: "OK",
    fullName: "Dr. Omar Khalil",
    department: "Cardiology",
    specialty: "Cardiologist",
    bio: "Heart care focused on your everyday wellbeing.",
    isBookingEnabled: true,
  },
  {
    id: 2,
    initials: "SA",
    fullName: "Dr. Sara Ahmad",
    department: "Dermatology",
    specialty: "Dermatologist",
    bio: "Thoughtful care for healthy, comfortable skin.",
    isBookingEnabled: true,
  },
  {
    id: 3,
    initials: "LH",
    fullName: "Dr. Lina Haddad",
    department: "Pediatrics",
    specialty: "Pediatrician",
    bio: "Caring support for children at every stage.",
    isBookingEnabled: false,
  },
  {
    id: 4,
    initials: "YN",
    fullName: "Dr. Yousef Nasser",
    department: "Orthopedics",
    specialty: "Orthopedic specialist",
    bio: "Helping you move with comfort and confidence.",
    isBookingEnabled: true,
  },
  {
    id: 5,
    initials: "MS",
    fullName: "Dr. Maya Saleh",
    department: "Neurology",
    specialty: "Neurologist",
    bio: "Personal care for brain and nervous system health.",
    isBookingEnabled: true,
  },
  {
    id: 6,
    initials: "AM",
    fullName: "Dr. Adam Mansour",
    department: "General Medicine",
    specialty: "General practitioner",
    bio: "Everyday healthcare built around your needs.",
    isBookingEnabled: false,
  },
];

const departments = [
  ...new Set(sampleDoctors.map((doctor) => doctor.department)),
];
const controlClass =
  "min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface py-3 text-base text-ink placeholder:text-muted";

function DoctorCard({ doctor }) {
  return (
    <article className="flex h-full min-w-0 flex-col rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-7">
      <div className="mb-4 flex items-center gap-4">
        <span
          aria-hidden="true"
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-mint text-2xl font-semibold text-primary-800"
        >
          {doctor.initials}
        </span>
        <p className="break-words text-sm text-muted">{doctor.department}</p>
      </div>
      <h2 className="text-xl font-semibold break-words sm:text-2xl">
        {doctor.fullName}
      </h2>
      <p className="mt-1 font-semibold text-primary-700">{doctor.specialty}</p>
      <p className="mt-2 break-words text-muted">{doctor.bio}</p>
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="flex items-center gap-2 text-sm text-muted">
            <span
              aria-hidden="true"
              className={`size-2.5 shrink-0 rounded-full ${doctor.isBookingEnabled ? "bg-primary-600" : "bg-muted/60"}`}
            />
            {doctor.isBookingEnabled
              ? "Available for booking"
              : "Bookings paused"}
          </p>
          <Link
            to={`/doctors/${doctor.id}`}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-primary-700 px-4 py-2 text-sm font-semibold text-primary-800 transition-colors hover:bg-primary-50"
          >
            View profile
          </Link>
        </div>
      </div>
    </article>
  );
}

function Doctors() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const searchTerm = search.trim().toLowerCase();
  const filteredDoctors = sampleDoctors.filter(
    (doctor) =>
      doctor.fullName.toLowerCase().includes(searchTerm) &&
      (!department || doctor.department === department) &&
      (!availableOnly || doctor.isBookingEnabled),
  );

  function clearFilters() {
    setSearch("");
    setDepartment("");
    setAvailableOnly(false);
  }

  return (
    <section aria-labelledby="doctors-heading">
      <h1 id="doctors-heading">Doctors</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        Find the right doctor for your care.
      </p>

      <div
        role="search"
        aria-label="Filter doctors"
        className="mt-8 grid items-end gap-5 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-7 lg:grid-cols-[1.2fr_1fr_auto] lg:gap-8"
      >
        <div className="min-w-0">
          <label
            htmlFor="doctor-search"
            className="mb-2 block text-sm font-semibold"
          >
            Search by doctor name
          </label>
          <div className="relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 4.5 4.5" />
            </svg>
            <input
              id="doctor-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search doctors…"
              className={`${controlClass} pr-4 pl-12`}
            />
          </div>
        </div>
        <div className="min-w-0">
          <label
            htmlFor="doctor-department"
            className="mb-2 block text-sm font-semibold"
          >
            Department
          </label>
          <div className="relative">
            <select
              id="doctor-department"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className={`${controlClass} appearance-none pr-12 pl-4`}
            >
              <option value="">All departments</option>
              {departments.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>
        <label
          htmlFor="doctor-availability"
          className="flex min-h-12 cursor-pointer items-center gap-3 text-base"
        >
          <input
            id="doctor-availability"
            type="checkbox"
            checked={availableOnly}
            onChange={(event) => setAvailableOnly(event.target.checked)}
            className="size-5 shrink-0 cursor-pointer accent-primary-700"
          />
          Available for booking
        </label>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="font-semibold sm:text-lg">
          {filteredDoctors.length}{" "}
          {filteredDoctors.length === 1 ? "doctor" : "doctors"} found
        </p>
        <p className="text-sm text-muted">Sample directory</p>
      </div>
      {filteredDoctors.length ? (
        <ul className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredDoctors.map((doctor) => (
            <li key={doctor.id} className="min-w-0">
              <DoctorCard doctor={doctor} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 rounded-panel border border-line bg-surface px-6 py-12 text-center shadow-panel">
          <h2 className="text-xl">No matching doctors</h2>
          <p className="mt-3 text-muted">
            Try another name or adjust your filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 min-h-11 rounded-control border border-control-border px-5 py-2 font-semibold text-primary-800 transition-colors hover:bg-primary-50"
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}

export default Doctors;
