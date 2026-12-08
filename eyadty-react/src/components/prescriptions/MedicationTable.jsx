function MedicationTable({ medications }) {
  return (
    <div className="overflow-x-auto">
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
                {item.quantity == null
                  ? '—'
                  : `${item.quantity} ${item.unit ?? ''}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export default MedicationTable
