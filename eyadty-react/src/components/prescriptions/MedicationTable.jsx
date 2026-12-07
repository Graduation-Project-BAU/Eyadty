function MedicationTable({ medications }) {
  return (
    <table className="mt-5 block w-full text-left md:table">
      <caption className="sr-only">Fictional medication names, doses, frequency, and duration for this sample prescription.</caption>
      <thead className="hidden bg-primary-50 text-primary-800 md:table-header-group">
        <tr>
          <th scope="col" className="rounded-l-control px-5 py-3 text-sm font-semibold">Medicine</th>
          <th scope="col" className="px-5 py-3 text-sm font-semibold">Dose</th>
          <th scope="col" className="px-5 py-3 text-sm font-semibold">Frequency</th>
          <th scope="col" className="rounded-r-control px-5 py-3 text-sm font-semibold">Duration</th>
        </tr>
      </thead>
      <tbody className="block divide-y divide-line md:table-row-group">
        {medications.map(medication => (
          <tr key={medication.id} className="grid grid-cols-3 gap-x-3 gap-y-4 py-5 first:pt-0 md:table-row md:py-0">
            <th scope="row" className="col-span-3 block text-left align-top font-normal md:table-cell md:w-1/2 md:px-5 md:py-5">
              <span className="block font-semibold break-words">{medication.name}</span>
              <span className="mt-1 block text-sm text-muted">{medication.form}</span>
              <span className="mt-2 block text-sm leading-relaxed text-muted">{medication.instructions}</span>
            </th>
            <td className="block align-top text-sm md:table-cell md:px-5 md:py-5 md:text-base"><span className="mb-1 block text-xs font-semibold text-muted md:hidden">Dose</span>{medication.dose}</td>
            <td className="block align-top text-sm md:table-cell md:px-5 md:py-5 md:text-base"><span className="mb-1 block text-xs font-semibold text-muted md:hidden">Frequency</span>{medication.frequency}</td>
            <td className="block align-top text-sm md:table-cell md:px-5 md:py-5 md:text-base"><span className="mb-1 block text-xs font-semibold text-muted md:hidden">Duration</span>{medication.duration}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default MedicationTable;
