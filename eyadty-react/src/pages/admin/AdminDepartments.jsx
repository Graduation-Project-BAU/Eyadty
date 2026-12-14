import { messages, t, translate, matchesClinicSearch } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useRef, useState } from 'react'
import { useGetDepartmentsQuery } from '../../store/api/departmentsApi'
import {
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
} from '../../store/api/adminApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import FormField from '../../components/common/FormField'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Icon from '../../components/common/Icon'
import IconAction from '../../components/common/IconAction'
import { getApiError } from '../../utility/apiError'
import { panelClass, buttonClass, secondaryClass, inputClass } from '../../utility/styles'
function AdminDepartments() {
  useTranslation()
  const query = useGetDepartmentsQuery()
  const [editing, setEditing] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [bookingFilter, setBookingFilter] = useState('')
  const editor = useRef(null)
  const [removing, setRemoving] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [validation, setValidation] = useState('')
  const [create, creation] = useCreateDepartmentMutation()
  const [update, updating] = useUpdateDepartmentMutation()
  const [remove, deletion] = useDeleteDepartmentMutation()
  const pending = creation.isLoading || updating.isLoading
  const departments = (query.currentData ?? []).filter(department =>
    (!bookingFilter || department.isBookingEnabled === (bookingFilter === 'enabled')) &&
    matchesClinicSearch(search, department.name, department.description),
  )
  useEffect(() => {
    if (!formOpen) return
    editor.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    editor.current?.querySelector('input')?.focus({ preventScroll: true })
  }, [formOpen, editing])
  function edit(department) {
    setFormOpen(true)
    setValidation('')
    creation.reset()
    updating.reset()
    setEditing(department)
    setFeedback('')
  }
  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const details = {
      name: String(fields.get('name') ?? '').trim(),
      description: String(fields.get('description') ?? '').trim(),
      isBookingEnabled: fields.has('isBookingEnabled'),
    }
    if (!details.name || !details.description) {
      setValidation(messages.nameAndDescriptionAreRequired)
      return
    }
    setValidation('')
    const result = await (editing
      ? update({ id: editing.id, ...details })
      : create(details))
    if (!result.error) {
      setEditing(null)
      setFormOpen(false)
      form.reset()
      setFeedback(messages.departmentSaved)
    }
  }
  async function confirmDelete() {
    if (deletion.isLoading) return
    const result = await remove(removing.id)
    if (!result.error) {
      if (editing?.id === removing.id) { setEditing(null); setFormOpen(false) }
      setRemoving(null)
      setFeedback(messages.departmentDeleted)
    }
  }
  return (
    <Page
      title={t('manageDepartments')}
      description={t('createDepartmentsAndControlWhetherTheyAcceptNew')}
      actions={
        <>
        <button type="button" className={buttonClass} disabled={pending} onClick={() => edit(null)}><Icon name="plus" className="size-4" />{t('addDepartment')}</button>
        <button
          className={secondaryClass}
          disabled={query.isFetching}
          onClick={query.refetch}
        >{t('refresh')}</button>
        </>
      }
    >
      {feedback ? (
        <p role="status" className="mb-6 text-primary-800">
          {translate(feedback)}
        </p>
      ) : null}
      {formOpen ? <section ref={editor} className={`${panelClass} mb-8 scroll-mt-28`}>
        <h2>{translate(editing ? t('edit', { value0: translate(editing.name) }) : messages.addDepartment)}</h2>
        <form
          key={editing?.id ?? 'new'}
          onSubmit={submit}
          className="mt-6 space-y-5"
        >
          <fieldset disabled={pending} className="space-y-5">
            <legend className="sr-only">{t('departmentInformation')}</legend>
            <FormField
              label={t('departmentName')}
              name="name"
              required
              maxLength={100}
              defaultValue={editing?.name ?? ''}
            />
            <FormField
              as="textarea"
              rows={3}
              label={t('description')}
              name="description"
              required
              maxLength={200}
              defaultValue={editing?.description ?? ''}
            />
            <FormField
              label={t('acceptNewBookings')}
              name="isBookingEnabled"
              type="checkbox"
              defaultChecked={editing?.isBookingEnabled ?? false}
            />
          </fieldset>
          {validation || creation.error || updating.error ? (
            <p role="alert" className="text-danger">
              {translate(validation || getApiError(creation.error || updating.error))}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <button disabled={pending} className={buttonClass}>
              {translate(pending ? messages.saving : messages.saveDepartment)}
            </button>
            <>
              <button
                type="button"
                disabled={pending}
                className={secondaryClass}
                onClick={() => { setFormOpen(false); setEditing(null); setValidation('') }}
              >{t('cancel')}</button>
            </>
          </div>
        </form>
      </section> : null}
      <div className="mb-6 grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]"><label><span className="mb-2 block text-sm font-semibold">{t('searchDepartments')}</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={t('departmentNameOrDescription')} className={inputClass} /></label><label><span className="mb-2 block text-sm font-semibold">{t('newBookings')}</span><select value={bookingFilter} onChange={event => setBookingFilter(event.target.value)} className={inputClass}><option value="">{t('allDepartments')}</option><option value="enabled">{t('enabled')}</option><option value="paused">{t('paused')}</option></select></label></div>
      {query.currentData && !query.error ? <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-muted">{translate(departments.length)} {t('departmentsFound')}</p>{search || bookingFilter ? <button type="button" className={secondaryClass} onClick={() => { setSearch(''); setBookingFilter('') }}>{t('clearFilters')}</button> : null}</div> : null}
      <QueryState
        query={query}
        empty={!departments.length}
        emptyMessage={translate(search || bookingFilter ? messages.noDepartmentsMatchTheseFilters : messages.noDepartmentsHaveBeenCreatedAddYourFirst)}
      />
      <div className="grid gap-5 md:grid-cols-2">
        {!query.error &&
          departments.map((department) => (
            <article key={department.id} className={panelClass}>
              <div className="flex flex-wrap items-start justify-between gap-3"><h2 className="text-xl font-semibold">{translate(department.name)}</h2><span className={`clinic-tag ${department.isBookingEnabled ? '' : 'bg-neutral-surface text-neutral-ink'}`}>{translate(department.isBookingEnabled ? messages.bookingsEnabled : messages.bookingsPaused)}</span></div>
              <p className="mt-3 break-words">{translate(department.description)}</p>
              <p className="mt-3 text-sm text-muted">{t('newBookings2')}{translate(' ')}
                {translate(department.isBookingEnabled ? messages.enabled : messages.disabled)}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <IconAction
                  icon="edit"
                  label={t('editDepartmentAction')}
                  accessibleLabel={`${t('editDepartmentAction')}: ${translate(department.name)}`}
                  disabled={pending}
                  onClick={() => edit(department)}
                />
                <IconAction
                  icon="trash"
                  label={t('deleteDepartment2')}
                  accessibleLabel={`${t('deleteDepartment2')}: ${translate(department.name)}`}
                  danger
                  disabled={pending || deletion.isLoading}
                  onClick={() => {
                    deletion.reset()
                    setRemoving(department)
                  }}
                />
              </div>
            </article>
          ))}
      </div>
      {removing ? (
        <ConfirmDialog
          title={t('deleteDepartment')}
          pending={deletion.isLoading}
          error={deletion.error}
          onClose={() => setRemoving(null)}
          onConfirm={confirmDelete}
          confirmLabel={t('deleteDepartment2')}
        >
          <p>{translate(removing.name)}</p>
          <p>{t('departmentsWithAssignedDoctorsOrRelatedRecordsCannot')}</p>
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}
export default AdminDepartments
