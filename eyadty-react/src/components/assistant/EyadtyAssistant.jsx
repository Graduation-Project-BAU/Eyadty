import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { useAskAssistantMutation } from '../../store/api/assistantApi'
import { getApiError } from '../../utility/apiError'
import { buttonClass, secondaryClass, inputClass } from '../../utility/styles'
import { translate } from '../../i18n/index.js'
import AssistantData, { AssistantAppointment } from './AssistantData'
import Icon from '../common/Icon'
import './Assistant.css'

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
const topicIcons = {
  booking: 'calendar',
  doctors: 'users',
  hours: 'clock',
  availability: 'search',
  nextAppointment: 'clipboard',
  location: 'external',
  password: 'shield',
}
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
  const suggestions = (
    <div className="assistant-topics">
      {topics.map((topic) => (
        <button
          key={topic}
          type="button"
          disabled={pending}
          className="assistant-topic disabled:opacity-50"
          onClick={() => send(t(`assistantTopic_${topic}`))}
        >
          <Icon name={topicIcons[topic]} className="size-4" />
          <span>{t(`assistantTopic_${topic}`)}</span>
        </button>
      ))}
    </div>
  )
  return (
    <aside className="eyadty-chat" aria-label={t('assistantTitle')}>
      {open ? (
        <section
          ref={panel}
          role="region"
          aria-labelledby="assistant-title"
          onKeyDown={(e) => {
            if (e.key === 'Escape') close()
          }}
          className="assistant-panel"
          id="eyadty-assistant-panel"
        >
          <header className="assistant-header">
            <div className="assistant-brand">
              <span className="assistant-avatar" aria-hidden="true">
                <Icon name="bot" className="size-6" />
              </span>
              <h2 id="assistant-title">{t('assistantTitle')}</h2>
            </div>
            <div className="flex shrink-0 gap-1">
              <button
                type="button"
                className="assistant-icon-button"
                onClick={clear}
                aria-label={t('assistantClear')}
                title={t('assistantClear')}
              >
                <Icon name="trash" />
              </button>
              <button
                type="button"
                className="assistant-icon-button"
                onClick={close}
                aria-label={t('assistantClose')}
                title={t('assistantClose')}
              >
                <Icon name="close" />
              </button>
            </div>
          </header>
          <div className="assistant-body">
            {!messages.length ? (
              <>
                <div className="assistant-welcome">
                  <h3 className="mb-2 text-lg font-semibold text-primary-800">
                    {t('assistantGreeting')}
                  </h3>
                  <p className="text-muted">{t('assistantWelcome')}</p>
                </div>
                {suggestions}
              </>
            ) : (
              <details>
                <summary className="cursor-pointer py-2 font-semibold text-primary-800">
                  {t('assistantTopics')}
                </summary>
                {suggestions}
              </details>
            )}
            <div
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              className="space-y-3"
            >
              {messages.map((item) => (
                <div
                  key={item.id}
                  className={`assistant-message ${item.reply ? 'assistant-message--bot' : 'assistant-message--user'}`}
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
            <details className="assistant-privacy">
              <summary>{t('assistantPrivacyTitle')}</summary>
              <p>{t('assistantPrivacy')}</p>
            </details>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(text)
            }}
            className="assistant-composer"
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
            <button
              type="submit"
              className={`${buttonClass} assistant-send`}
              disabled={pending || !text.trim()}
            >
              <Icon name="send" className="size-4" />
              <span>{t('assistantSend')}</span>
            </button>
          </form>
        </section>
      ) : null}
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="eyadty-assistant-panel"
        aria-label={open ? t('assistantClose') : t('assistantTitle')}
        title={t('assistantTitle')}
        className="assistant-launcher"
      >
        <Icon name={open ? 'chevron' : 'bot'} className="size-7" />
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
