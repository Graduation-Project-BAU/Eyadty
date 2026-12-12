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
import { getApiError } from '../../utility/apiError'
import { panelClass, buttonClass, secondaryClass, dangerClass, inputClass } from '../../utility/styles'
function AdminDepartments() {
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
    `${department.name} ${department.description ?? ''}`.toLowerCase().includes(search.trim().toLowerCase()),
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
      setValidation('Name and description are required.')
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
      setFeedback('Department saved.')
    }
  }
  async function confirmDelete() {
    if (deletion.isLoading) return
    const result = await remove(removing.id)
    if (!result.error) {
      if (editing?.id === removing.id) { setEditing(null); setFormOpen(false) }
      setRemoving(null)
      setFeedback('Department deleted.')
    }
  }
  return (
    <Page
      title="Manage departments"
      description="Create departments and control whether they accept new bookings."
      actions={
        <>
        <button type="button" className={buttonClass} disabled={pending} onClick={() => edit(null)}><Icon name="plus" className="size-4" />Add department</button>
        <button
          className={secondaryClass}
          disabled={query.isFetching}
          onClick={query.refetch}
        >
          Refresh
        </button>
        </>
      }
    >
      {feedback ? (
        <p role="status" className="mb-6 text-primary-800">
          {feedback}
        </p>
      ) : null}
      {formOpen ? <section ref={editor} className={`${panelClass} mb-8 scroll-mt-28`}>
        <h2>{editing ? `Edit ${editing.name}` : 'Add department'}</h2>
        <form
          key={editing?.id ?? 'new'}
          onSubmit={submit}
          className="mt-6 space-y-5"
        >
          <fieldset disabled={pending} className="space-y-5">
            <legend className="sr-only">Department information</legend>
            <FormField
              label="Department name"
              name="name"
              required
              maxLength={100}
              defaultValue={editing?.name ?? ''}
            />
            <FormField
              as="textarea"
              rows={3}
              label="Description"
              name="description"
              required
              maxLength={200}
              defaultValue={editing?.description ?? ''}
            />
            <FormField
              label="Accept new bookings"
              name="isBookingEnabled"
              type="checkbox"
              defaultChecked={editing?.isBookingEnabled ?? false}
            />
          </fieldset>
          {validation || creation.error || updating.error ? (
            <p role="alert" className="text-danger">
              {validation || getApiError(creation.error || updating.error)}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <button disabled={pending} className={buttonClass}>
              {pending ? 'Saving…' : 'Save department'}
            </button>
            <>
              <button
                type="button"
                disabled={pending}
                className={secondaryClass}
                onClick={() => { setFormOpen(false); setEditing(null); setValidation('') }}
              >
                Cancel
              </button>
            </>
          </div>
        </form>
      </section> : null}
      <div className="mb-6 grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]"><label><span className="mb-2 block text-sm font-semibold">Search departments</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Department name or description" className={inputClass} /></label><label><span className="mb-2 block text-sm font-semibold">New bookings</span><select value={bookingFilter} onChange={event => setBookingFilter(event.target.value)} className={inputClass}><option value="">All departments</option><option value="enabled">Enabled</option><option value="paused">Paused</option></select></label></div>
      {query.currentData && !query.error ? <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-muted">{departments.length} departments found</p>{search || bookingFilter ? <button type="button" className={secondaryClass} onClick={() => { setSearch(''); setBookingFilter('') }}>Clear filters</button> : null}</div> : null}
      <QueryState
        query={query}
        empty={!departments.length}
        emptyMessage={search || bookingFilter ? 'No departments match these filters.' : 'No departments have been created. Add your first department to get started.'}
      />
      <div className="grid gap-5 md:grid-cols-2">
        {!query.error &&
          departments.map((department) => (
            <article key={department.id} className={panelClass}>
              <div className="flex flex-wrap items-start justify-between gap-3"><h2 className="text-xl font-semibold">{department.name}</h2><span className={`clinic-tag ${department.isBookingEnabled ? '' : 'bg-neutral-surface text-neutral-ink'}`}>{department.isBookingEnabled ? 'Bookings enabled' : 'Bookings paused'}</span></div>
              <p className="mt-3 break-words">{department.description}</p>
              <p className="mt-3 text-sm text-muted">
                New bookings:{' '}
                {department.isBookingEnabled ? 'Enabled' : 'Disabled'}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  className={secondaryClass}
                  disabled={pending}
                  onClick={() => edit(department)}
                >
                  Edit {department.name}
                </button>
                <button
                  className={dangerClass}
                  disabled={pending || deletion.isLoading}
                  onClick={() => {
                    deletion.reset()
                    setRemoving(department)
                  }}
                >
                  Delete {department.name}
                </button>
              </div>
            </article>
          ))}
      </div>
      {removing ? (
        <ConfirmDialog
          title="Delete department?"
          pending={deletion.isLoading}
          error={deletion.error}
          onClose={() => setRemoving(null)}
          onConfirm={confirmDelete}
          confirmLabel="Delete department"
        >
          <p>{removing.name}</p>
          <p>
            Departments with assigned doctors or related records cannot be
            deleted.
          </p>
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}
export default AdminDepartments
