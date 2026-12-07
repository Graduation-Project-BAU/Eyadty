import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import BookingConfirmationModal from "../../components/appointments/BookingConfirmationModal";

const workingHours = [
  { day: "Monday", hours: "09:00 AM – 03:00 PM" },
  { day: "Wednesday", hours: "09:00 AM – 03:00 PM" },
  { day: "Thursday", hours: "10:00 AM – 04:00 PM" },
];

const appointmentDays = [
  { day: "Mon", date: "2026-12-14", label: "Monday, 14 December 2026" },
  { day: "Wed", date: "2026-12-16", label: "Wednesday, 16 December 2026" },
  { day: "Thu", date: "2026-12-17", label: "Thursday, 17 December 2026" },
];

const appointmentTimes = [
  { time: "09:00 AM", available: true },
  { time: "09:30 AM", available: false },
  { time: "10:00 AM", available: true },
  { time: "10:30 AM", available: true, selected: true },
  { time: "11:00 AM", available: true },
  { time: "11:30 AM", available: false },
];

function DoctorDetails() {
  const [selectedDay, setSelectedDay] = useState(appointmentDays[0]);
  const [selectedTime, setSelectedTime] = useState("10:30 AM");
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const bookingButtonRef = useRef(null);

  function closeConfirmation() {
    setIsConfirmationOpen(false);
    requestAnimationFrame(() => bookingButtonRef.current?.focus());
  }

  return (
    <section aria-labelledby="doctor-heading">
      <Link
        to="/doctors"
        className="mb-8 inline-flex min-h-11 items-center gap-2 rounded-control font-semibold text-primary-800 hover:underline"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
        >
          <path d="m12 5-7 7 7 7M5 12h14" />
        </svg>
        Back to doctors
      </Link>

      <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_1fr]">
        {/* Doctor information */}
        <div className="min-w-0 space-y-6">
          <div className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div
                aria-hidden="true"
                className="flex size-24 shrink-0 items-center justify-center rounded-full bg-mint text-4xl font-semibold text-primary-800"
              >
                OK
              </div>

              <div className="min-w-0">
                <p className="mb-2 text-sm font-medium text-muted">
                  Cardiology
                </p>

                <h1
                  id="doctor-heading"
                  className="break-words text-3xl sm:text-4xl"
                >
                  Dr. Omar Khalil
                </h1>

                <p className="mt-2 text-lg font-semibold text-primary-700">
                  Cardiologist
                </p>
              </div>
            </div>

            <div className="mt-7 flex items-center gap-2 border-t border-line pt-5 text-sm font-medium text-primary-800">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full bg-primary-600"
              />
              Available for booking
            </div>
          </div>

          {/* About */}
          <section
            aria-labelledby="about-doctor-heading"
            className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8"
          >
            <h2 id="about-doctor-heading">About the doctor</h2>

            <p className="mt-4 leading-relaxed text-muted">
              Dr. Omar provides thoughtful, personalized heart care. He takes
              time to understand your concerns, explain your options, and help
              you feel comfortable with the next steps in your care.
            </p>

            <p className="mt-4 leading-relaxed text-muted">
              His areas of care include heart health assessments, blood pressure
              management, and ongoing cardiovascular follow-up.
            </p>

            <dl className="mt-6 grid gap-5 border-t border-line pt-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted">Department</dt>
                <dd className="mt-1 font-semibold">Cardiology</dd>
              </div>

              <div>
                <dt className="text-sm text-muted">Specialty</dt>
                <dd className="mt-1 font-semibold">Cardiologist</dd>
              </div>
            </dl>
          </section>

          {/* Working hours */}
          <section
            aria-labelledby="working-hours-heading"
            className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8"
          >
            <h2 id="working-hours-heading">Working hours</h2>

            <p className="mt-3 text-sm text-muted">
              Appointment times are shown in clinic local time.
            </p>

            <dl className="mt-6 divide-y divide-line">
              {workingHours.map((item) => (
                <div
                  key={item.day}
                  className="flex flex-wrap items-center justify-between gap-2 py-4 first:pt-0 last:pb-0"
                >
                  <dt className="font-medium">{item.day}</dt>
                  <dd className="text-sm text-muted">{item.hours}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {/* Appointment panel */}
        <aside
          aria-labelledby="appointment-heading"
          className="min-w-0 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8"
        >
          <h2 id="appointment-heading">Book an appointment</h2>

          <p className="mt-3 text-muted">
            Choose a day and time for your visit.
          </p>

          <p className="mt-4 rounded-control bg-primary-50 px-4 py-3 text-sm text-primary-800">
            Sample schedule — preview the booking steps without creating an appointment.
          </p>

          {/* Day selection */}
          <div className="mt-8">
            <h3 className="text-sm font-semibold">Select a day</h3>

            <div className="mt-3 grid grid-cols-3 gap-3">
              {appointmentDays.map((item) => (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => setSelectedDay(item)}
                  aria-pressed={selectedDay.date === item.date}
                  aria-label={item.label}
                  className={`min-h-14 rounded-control border px-3 py-3 text-sm font-semibold transition-colors ${
                    selectedDay.date === item.date
                      ? "border-primary-700 bg-primary-700 text-white"
                      : "border-control-border text-ink hover:bg-primary-50"
                  }`}
                >
                  {item.day} {item.date.slice(-2)}
                </button>
              ))}
            </div>
          </div>

          {/* Time selection */}
          <div className="mt-7">
            <h3 className="text-sm font-semibold">Select a time</h3>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
              {appointmentTimes.map((item) => (
                <button
                  key={item.time}
                  type="button"
                  disabled={!item.available}
                  onClick={() => setSelectedTime(item.time)}
                  aria-pressed={selectedTime === item.time}
                  className={`min-h-12 rounded-control border px-3 py-3 text-sm font-medium transition-colors ${
                    selectedTime === item.time
                      ? "border-primary-700 bg-primary-50 text-primary-800 ring-1 ring-primary-700"
                      : item.available
                        ? "border-control-border text-ink hover:bg-primary-50"
                        : "cursor-not-allowed border-line bg-canvas text-muted line-through"
                  }`}
                >
                  {item.time}
                </button>
              ))}
            </div>
          </div>

          {/* Selection summary */}
          <div className="mt-8 rounded-control border border-line bg-canvas p-5">
            <h3 className="font-semibold">Your selection</h3>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Doctor</dt>
                <dd className="text-right font-medium">Dr. Omar Khalil</dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-muted">Day</dt>
                <dd className="text-right font-medium">{selectedDay.label}</dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-muted">Time</dt>
                <dd className="font-medium">{selectedTime}</dd>
              </div>
            </dl>
          </div>

          <button
            type="button"
            ref={bookingButtonRef}
            onClick={() => setIsConfirmationOpen(true)}
            aria-haspopup="dialog"
            className="mt-6 flex min-h-12 w-full items-center justify-center gap-3 rounded-control bg-primary-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-800 motion-reduce:transition-none"
          >
            Book appointment
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
        </aside>
      </div>
      {isConfirmationOpen ? (
        <BookingConfirmationModal
          appointment={{ initials: "OK", doctorName: "Dr. Omar Khalil", specialty: "Cardiologist", department: "Cardiology", date: selectedDay.date, dateLabel: selectedDay.label, time: selectedTime }}
          onClose={closeConfirmation}
        />
      ) : null}
    </section>
  );
}

export default DoctorDetails;
