function quantityLabel(item) {
  return item.quantity == null ? '—' : `${item.quantity} ${item.unit ?? ''}`.trim()
}

function MedicationTable({ medications }) {
  return (
    <>
      <ul aria-label="Prescribed medications" className="divide-y divide-line md:hidden">
        {medications.map((item, index) => (
          <li key={item.id ?? index} className="min-w-0 py-5 first:pt-0 last:pb-0">
            <h3 className="font-semibold break-words">{item.medicationName}</h3>
            {item.instructions ? <p className="mt-3 whitespace-pre-wrap break-words text-sm text-muted">{item.instructions}</p> : null}
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 text-sm">
              {[
                ['Dose', item.dose],
                ['Frequency', item.frequency],
                ['Duration', item.duration],
                ['Quantity', quantityLabel(item)],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-muted">{label}</dt>
                  <dd className="mt-1 font-medium break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Prescribed medication details</caption>
        <thead>
          <tr className="border-b border-line">
            <th className="p-3">Medication</th>
            <th className="p-3">Dose</th>
            <th className="p-3">Frequency</th>
            <th className="p-3">Duration</th>
            <th className="p-3">Quantity</th>
          </tr>
        </thead>
        <tbody>
          {medications.map((item, index) => (
            <tr
              key={item.id ?? index}
              className="border-b border-line align-top"
            >
              <td className="min-w-48 p-3">
                <strong className="break-words">{item.medicationName}</strong>
                {item.instructions ? (
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted">
                    {item.instructions}
                  </p>
                ) : null}
              </td>
              <td className="p-3">{item.dose}</td>
              <td className="p-3">{item.frequency}</td>
              <td className="p-3">{item.duration}</td>
              <td className="p-3">
                {quantityLabel(item)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  )
}
export default MedicationTable
