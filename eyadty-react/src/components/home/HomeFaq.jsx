import { useGetAssistantFaqQuery } from '../../store/api/assistantApi'
import QueryState from '../common/QueryState'
import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'
import Icon from '../common/Icon'

const questions = [
  {
    question: messages.howDoIBookAnAppointment,
    label: messages.browseDoctors,
    to: ROUTES.DOCTORS,
  },
  {
    question: messages.howDoIFindTheRightDepartment,
    label: messages.browseDepartments,
    to: ROUTES.DEPARTMENTS,
  },
  {
    question: messages.whichTimeZoneAreAppointmentsShownIn,
  },
  {
    question: messages.whereCanICheckABookingIMade,
    label: messages.openMyAppointments,
    to: ROUTES.MY_APPOINTMENTS,
  },
]

export default function HomeFaq() {
  const { i18n } = useTranslation()
  const query = useGetAssistantFaqQuery(i18n.resolvedLanguage === 'ar' ? 'ar' : 'en')
  return (
    <section aria-labelledby="home-faq-heading" className="border-t border-line pt-7 sm:pt-9">
      <h2 data-home-reveal id="home-faq-heading" className="text-3xl sm:text-4xl">{t('frequentlyAskedQuestions')}</h2>
      <QueryState query={query} />
      <div className="mt-5 grid items-start gap-3 md:grid-cols-2">
        {(query.currentData && !query.error ? questions : []).map(({ question, label, to }, index) => (
          <details key={question} data-home-reveal={index} className="group rounded-control border border-line bg-surface">
            <summary className="home-interactive flex min-h-12 list-none items-center justify-between gap-4 rounded-control px-4 py-3 font-semibold hover:bg-primary-50 [&::-webkit-details-marker]:hidden">
              {translate(question)}
              <Icon name="chevron" className="size-4 text-primary-700 transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-4 pb-4 text-sm leading-relaxed text-muted">
              <p data-home-reveal>{query.currentData[index]?.text}</p>
              {to && (
                <Link data-home-reveal="1" to={to} className="home-interactive mt-1 inline-flex min-h-11 items-center gap-2 rounded-sm font-semibold text-primary-800 underline-offset-4 hover:underline">
                  {translate(label)} <Icon name="arrow" className="size-4" />
                </Link>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
