import { Link } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'
import Icon from '../common/Icon'

const questions = [
  {
    question: 'How do I book an appointment?',
    answer: 'Open a doctor’s profile, choose an available date and time, then sign in with a patient account to review and confirm the booking.',
    label: 'Browse doctors',
    to: ROUTES.DOCTORS,
  },
  {
    question: 'How do I find the right department?',
    answer: 'Browse the department directory by specialty. Select a department to see the doctors who work there.',
    label: 'Browse departments',
    to: ROUTES.DEPARTMENTS,
  },
  {
    question: 'Which time zone are appointments shown in?',
    answer: 'Doctor schedules and appointment times are shown in Amman time (Asia/Amman).',
  },
  {
    question: 'Where can I check a booking I made?',
    answer: 'Sign in to your patient account and open My Appointments to see the booking details and its current status.',
    label: 'Open My Appointments',
    to: ROUTES.MY_APPOINTMENTS,
  },
]

export default function HomeFaq() {
  return (
    <section aria-labelledby="home-faq-heading" className="border-t border-line pt-7 sm:pt-9">
      <h2 data-home-reveal id="home-faq-heading" className="text-3xl sm:text-4xl">Frequently asked questions</h2>
      <div className="mt-5 grid items-start gap-3 md:grid-cols-2">
        {questions.map(({ question, answer, label, to }, index) => (
          <details key={question} data-home-reveal={index} className="group rounded-control border border-line bg-surface">
            <summary className="home-interactive flex min-h-12 list-none items-center justify-between gap-4 rounded-control px-4 py-3 font-semibold hover:bg-primary-50 [&::-webkit-details-marker]:hidden">
              {question}
              <Icon name="chevron" className="size-4 text-primary-700 transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-4 pb-4 text-sm leading-relaxed text-muted">
              <p data-home-reveal>{answer}</p>
              {to && (
                <Link data-home-reveal="1" to={to} className="home-interactive mt-1 inline-flex min-h-11 items-center gap-2 rounded-sm font-semibold text-primary-800 underline-offset-4 hover:underline">
                  {label} <Icon name="arrow" className="size-4" />
                </Link>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
