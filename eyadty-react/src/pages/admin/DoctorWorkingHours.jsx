import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  useGetDoctorQuery,
  useGetDoctorHoursQuery,
} from '../../store/api/doctorsApi'
import { useSetDoctorHoursMutation } from '../../store/api/adminApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import FormField from '../../components/common/FormField'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Icon from '../../components/common/Icon'
import { days, isId } from '../../utility/clinic'
import { getApiError } from '../../utility/apiError'
import { panelClass, buttonClass, secondaryClass } from '../../utility/styles'
function HoursForm({ doctorId, initialHours }) {
  useTranslation()
  const [rows, setRows] = useState(() =>
    initialHours.map((period) => ({ ...period, key: crypto.randomUUID() })),
  )
  const [setHours, { isLoading, error }] = useSetDoctorHoursMutation()
  const [feedback, setFeedback] = useState('')
  const [validation, setValidation] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const [confirmPreset, setConfirmPreset] = useState(false)
  function loadWeekdayPreset() {
    setRows([0, 1, 2, 3, 4].map(dayOfWeek => ({ key: crypto.randomUUID(), dayOfWeek, startTime: '09:00:00', endTime: '17:00:00' })))
    setValidation('')
    setFeedback(messages.weekdayPresetLoadedSaveWorkingHoursToApply)
    setConfirmPreset(false)
  }
  async function save(hours) {
    if (isLoading) return
    const result = await setHours({ id: doctorId, hours })
    if (!result.error) {
      setFeedback(messages.workingHoursSaved)
      setConfirmClear(false)
    }
  }
  function submit(event) {
    event.preventDefault()
    if (isLoading) return
    setFeedback('')
    setValidation('')
    if (!rows.length) {
      setConfirmClear(true)
      return
    }
    const fields = new FormData(event.currentTarget)
    const normalize = (time) => (time.length === 5 ? `${time}:00` : time)
    const hours = rows.map((row) => ({
      dayOfWeek: Number(fields.get(`${row.key}-day`)),
      startTime: normalize(String(fields.get(`${row.key}-start`) ?? '')),
      endTime: normalize(String(fields.get(`${row.key}-end`) ?? '')),
    }))
    if (
      hours.some(
        (period) =>
          !period.startTime ||
          !period.endTime ||
          period.startTime >= period.endTime,
      )
    ) {
      setValidation(
        messages.eachWorkingPeriodMustEndAfterItStarts,
      )
      return
    }
    const ordered = [...hours].sort(
      (a, b) =>
        a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime),
    )
    if (
      ordered.some(
        (period, index) =>
          index > 0 &&
          period.dayOfWeek === ordered[index - 1].dayOfWeek &&
          period.startTime < ordered[index - 1].endTime,
      )
    ) {
      setValidation(messages.workingPeriodsOnTheSameDayCannotOverlap)
      return
    }
    save(hours)
  }
  return (
    <section className={panelClass}>
      <h2>{t('weeklyWorkingPeriods')}</h2>
      <p className="mt-3 text-muted">{t('setTheWeeklyPeriodsWhenPatientsCanBook')}</p>
      <form onSubmit={submit} onChange={() => setFeedback('')} className="mt-6 space-y-5">
        <fieldset disabled={isLoading} className="min-w-0 space-y-5">
          <legend className="sr-only">{t('workingPeriods')}</legend>
          <button type="button" className={secondaryClass} onClick={() => rows.length ? setConfirmPreset(true) : loadWeekdayPreset()}><Icon name="calendar" className="size-4" />{t('loadSunThu09001700')}</button>
          {!rows.length ? <p className="rounded-control bg-primary-50 p-4 text-sm text-primary-800">{t('noWorkingPeriodsAreSetAddAPeriod')}</p> : null}
          {rows.map((row, index) => (
            <div
              key={row.key}
              className="grid items-end gap-4 rounded-control border border-line p-4 md:grid-cols-2 xl:grid-cols-[1.1fr_1fr_1fr_auto]"
            >
              <FormField
                as="select"
                label={t('day', { value0: translate(index + 1) })}
                name={`${row.key}-day`}
                defaultValue={row.dayOfWeek}
                required
              >
                {days.map((day, value) => (
                  <option key={day} value={value}>
                    {translate(day)}
                  </option>
                ))}
              </FormField>
              <FormField
                label={t('start', { value0: translate(index + 1) })}
                name={`${row.key}-start`}
                type="time"
                step={1}
                defaultValue={row.startTime?.slice(0, 8) ?? '09:00:00'}
                required
              />
              <FormField
                label={t('end', { value0: translate(index + 1) })}
                name={`${row.key}-end`}
                type="time"
                step={1}
                defaultValue={row.endTime?.slice(0, 8) ?? '17:00:00'}
                required
              />
              <button
                type="button"
                className={secondaryClass}
                onClick={() => {
                  setFeedback('')
                  setRows((previous) =>
                    previous.filter((period) => period.key !== row.key),
                  )
                }}
              >{t('removePeriod')}{translate(index + 1)}
              </button>
            </div>
          ))}
          <button
            type="button"
            className={secondaryClass}
            onClick={() => {
              setFeedback('')
              setRows((previous) => [
                ...previous,
                { key: crypto.randomUUID(), dayOfWeek: 0 },
              ])
            }}
          >{t('addWorkingPeriod')}</button>
        </fieldset>
        {validation || error ? (
          <p role="alert" className="text-danger">
            {translate(validation || getApiError(error))}
          </p>
        ) : null}
        {feedback ? (
          <p role="status" className="text-primary-800">
            {translate(feedback)}
          </p>
        ) : null}
        <button disabled={isLoading} className={buttonClass}>
          {translate(isLoading
            ? messages.saving
            : rows.length
              ? messages.saveWorkingHours
              : messages.clearWorkingHours)}
        </button>
      </form>
      {confirmPreset ? <ConfirmDialog title={t('replaceTheWorkingPeriods')} confirmLabel={t('loadWeekdayPreset')} onConfirm={loadWeekdayPreset} onClose={() => setConfirmPreset(false)}><p>{t('thisReplacesThePeriodsInThisFormWith')}</p></ConfirmDialog> : null}
      {confirmClear ? (
        <ConfirmDialog
          title={t('clearThisSchedule')}
          pending={isLoading}
          error={error}
          onClose={() => setConfirmClear(false)}
          onConfirm={() => save([])}
          confirmLabel={t('clearSchedule')}
        >
          <p>{t('allWorkingPeriodsWillBeRemovedThisChange')}</p>
        </ConfirmDialog>
      ) : null}
    </section>
  )
}
function DoctorWorkingHours() {
  useTranslation()
  const { id } = useParams()
  const options = { skip: !isId(id) }
  const doctor = useGetDoctorQuery(id, options)
  const hours = useGetDoctorHoursQuery(id, options)
  if (!isId(id)) return <Page title={t('doctorNotFound')} />
  return (
    <Page
      title={t('workingHours2', { value0: translate(doctor.currentData ? ` · ${doctor.currentData.fullName}` : '') })}
      actions={
        <Link className={secondaryClass} to="/admin/doctors">{t('backToDoctors')}</Link>
      }
    >
      <QueryState query={doctor} />
      <QueryState query={hours} />
      {doctor.currentData &&
      hours.currentData &&
      !doctor.error &&
      !hours.error ? (
        <HoursForm
          key={id}
          doctorId={Number(id)}
          initialHours={hours.currentData}
        />
      ) : null}
    </Page>
  )
}
export default DoctorWorkingHours
