import { inputClass } from '../../utility/styles'

function FormField({ label, as: Tag = 'input', children, ...props }) {
  const id = props.id ?? props.name
  if (props.type === 'checkbox')
    return (
      <label className="flex min-h-11 items-center gap-3" htmlFor={id}>
        <input {...props} id={id} className="size-5" />
        {label}
      </label>
    )
  return (
    <label htmlFor={id} className="block min-w-0">
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <Tag {...props} id={id} className={inputClass}>
        {children}
      </Tag>
    </label>
  )
}
export default FormField
