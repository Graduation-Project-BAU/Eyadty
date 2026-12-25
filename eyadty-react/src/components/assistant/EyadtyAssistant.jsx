import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { useAskAssistantMutation } from '../../store/api/assistantApi'
import { getApiError } from '../../utility/apiError'
import { buttonClass, secondaryClass, inputClass } from '../../utility/styles'
import { translate } from '../../i18n/index.js'
import AssistantData, { AssistantAppointment } from './AssistantData'

const paths = new Set([
  '/',
  '/doctors',
  '/departments',
  '/my-appointments',
  '/my-prescriptions',
  '/location',
  '/forgot-password',
  '/confirm-email',
])
const topics = [
  'booking',
  'doctors',
  'hours',
  'availability',
  'nextAppointment',
  'location',
  'password',
]

function Reply({ reply }) {
  const [doctor, setDoctor] = useState(null)
  return (
    <div className="space-y-2">
      <p className="whitespace-pre-wrap">{reply.text}</p>
      {reply.intent === 'nextAppointment' ? <AssistantAppointment /> : null}
      {reply.doctors?.length ? (
        <div className="flex flex-wrap gap-2">
          {reply.doctors.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={doctor?.id === item.id}
              className={secondaryClass}
              onClick={() => setDoctor(item)}
            >
              {translate(item.name)}
            </button>
          ))}
        </div>
      ) : null}
      {doctor ? (
        <AssistantData
          key={doctor.id}
          doctor={doctor}
          intent={reply.intent}
          initialDate={reply.date}
        />
      ) : null}
      <div className="flex flex-wrap gap-2">
        {reply.actions
          ?.filter((action) => paths.has(action.path))
          .map((action) => (
            <Link
              key={action.path}
              className="font-semibold text-primary-800 underline"
              to={action.path}
            >
              {action.label}
            </Link>
          ))}
      </div>
    </div>
  )
}

function Conversation() {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([])
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [ask] = useAskAssistantMutation()
  const request = useRef(null)
  const generation = useRef(0)
  const panel = useRef(null)
  const trigger = useRef(null)
  const input = useRef(null)
  const end = useRef(null)
  useEffect(
    () => () => {
      generation.current += 1
      request.current?.abort()
    },
    [],
  )
  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])
  useEffect(() => {
    if (open) end.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, open, pending])
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  function clear() {
    generation.current += 1
    request.current?.abort()
    request.current = null
    setMessages([])
    setText('')
    setError('')
    setPending(false)
    input.current?.focus()
  }
  async function send(value) {
    const message = value.trim()
    if (!message || pending || request.current || message.length > 500) return
    const current = ++generation.current
    setMessages((items) => [
      ...items.slice(-18),
      { id: crypto.randomUUID(), text: message },
    ])
    setText('')
    setError('')
    setPending(true)
    const operation = ask({
      message,
      language: i18n.resolvedLanguage === 'ar' ? 'ar' : 'en',
    })
    request.current = operation
    try {
      const reply = await operation.unwrap()
      if (generation.current === current)
        setMessages((items) => [...items, { id: crypto.randomUUID(), reply }])
    } catch (failure) {
      if (generation.current === current) setError(getApiError(failure))
    } finally {
      operation.reset()
      if (request.current === operation) request.current = null
      if (generation.current === current) setPending(false)
    }
  }
  return (
    <aside
      className="fixed bottom-4 end-4 z-50 max-w-[calc(100vw-2rem)]"
      aria-label={t('assistantTitle')}
    >
      {open ? (
        <section
          ref={panel}
          role="region"
          aria-labelledby="assistant-title"
          onKeyDown={(e) => {
            if (e.key === 'Escape') close()
          }}
          className="mb-3 flex max-h-[min(640px,calc(100dvh-6rem))] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-panel border border-line bg-surface shadow-2xl"
        >
          <header className="flex items-center justify-between gap-2 border-b border-line p-3">
            <h2 id="assistant-title" className="text-lg">
              {t('assistantTitle')}
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-control p-2 text-sm"
                onClick={clear}
              >
                {t('assistantClear')}
              </button>
              <button
                type="button"
                className="rounded-control p-2"
                onClick={close}
                aria-label={t('assistantClose')}
              >
                ×
              </button>
            </div>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto p-4 text-sm">
            <p className="mb-3 text-muted">{t('assistantWelcome')}</p>
            <p className="mb-3 text-xs text-muted">{t('assistantPrivacy')}</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {topics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={pending}
                  className="rounded-control border border-line px-3 py-2 text-primary-800 disabled:opacity-50"
                  onClick={() => send(t(`assistantTopic_${topic}`))}
                >
                  {t(`assistantTopic_${topic}`)}
                </button>
              ))}
            </div>
            <div
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              className="space-y-3"
            >
              {messages.map((item) => (
                <div
                  key={item.id}
                  className={`break-words rounded-control p-3 ${item.reply ? 'border border-line' : 'bg-primary-50 text-primary-800'}`}
                  dir="auto"
                >
                  {item.reply ? <Reply reply={item.reply} /> : item.text}
                </div>
              ))}
            </div>
            {pending ? (
              <p role="status" className="mt-3">
                {t('assistantThinking')}
              </p>
            ) : null}
            {error ? (
              <p role="alert" className="mt-3 text-danger">
                {error}
              </p>
            ) : null}
            <div ref={end} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(text)
            }}
            className="flex gap-2 border-t border-line p-3"
          >
            <label className="sr-only" htmlFor="assistant-message">
              {t('assistantMessage')}
            </label>
            <input
              ref={input}
              id="assistant-message"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              autoComplete="off"
              className={inputClass}
              placeholder={t('assistantMessage')}
            />
            <button className={buttonClass} disabled={pending || !text.trim()}>
              {t('assistantSend')}
            </button>
          </form>
        </section>
      ) : null}
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`${buttonClass} shadow-panel`}
      >
        {t('assistantTitle')}
      </button>
    </aside>
  )
}

export default function EyadtyAssistant() {
  const sessionId = useSelector((state) => state.auth.sessionId)
  const { i18n } = useTranslation()
  return (
    <Conversation key={`${sessionId || 'guest'}:${i18n.resolvedLanguage}`} />
  )
}
