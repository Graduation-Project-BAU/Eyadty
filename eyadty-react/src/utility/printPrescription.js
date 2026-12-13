import i18n, { messages, t, translate } from '../i18n/index.js'
import { formatDateTime } from './clinic'

// Build a local print document with text nodes so clinical text is never interpreted as HTML.
export async function printPrescription(prescription) {
  const frame = document.createElement('iframe')
  frame.title = t('prescriptionPrintDocument')
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1px;height:1px;border:0;'
  document.body.append(frame)
  const printWindow = frame.contentWindow
  const doc = frame.contentDocument
  let expiry
  function cleanup() {
    clearTimeout(expiry)
    frame.remove()
  }
  try {
    function element(tag, text, parent = doc.body) {
      const node = doc.createElement(tag)
      if (text != null) node.textContent = String(translate(text))
      parent.append(node)
      return node
    }
    doc.documentElement.lang = i18n.language
    doc.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr'
    doc.title = t('eyadtyPrescription', { value0: translate(prescription.id) })
    const style = element('style', null, doc.head)
    style.textContent = '@page{size:A4;margin:18mm}body{font:12pt/1.5 "Segoe UI",Arial,sans-serif;color:#173d3b;margin:0}h1{font-size:24pt;margin:0 0 8mm}h2{font-size:16pt;margin:0 0 3mm}p{margin:2mm 0}header{border-bottom:1px solid #d8e5df;padding-bottom:6mm;margin-bottom:8mm}table{width:100%;border-collapse:collapse;margin-top:8mm;table-layout:fixed}th,td{text-align:start;padding:3mm 2mm;border-bottom:1px solid #d8e5df;vertical-align:top;overflow-wrap:anywhere}th{font-size:10pt}th:first-child{width:30%}tr{break-inside:avoid}thead{display:table-header-group}small{display:block;font-size:10pt;white-space:pre-wrap;margin-top:2mm}footer{margin-top:10mm;font-size:10pt;color:#536b69}'
    const header = element('header')
    element('h1', messages.eyadty2, header)
    element('h2', t('prescription2', { value0: translate(prescription.id) }), header)
    element('p', prescription.doctorName, header)
    element('p', t('visit4', { value0: translate(prescription.departmentName), value1: translate(prescription.visitId) }), header)
    element('p', t('issued2', { value0: translate(formatDateTime(prescription.issuedAt)) }), header)
    if (prescription.updatedAt) element('p', t('updated3', { value0: translate(formatDateTime(prescription.updatedAt)) }), header)
    const table = element('table')
    const headings = element('tr', null, element('thead', null, table))
    for (const label of [messages.medication, messages.dose, messages.frequency, messages.duration, messages.quantity2]) element('th', label, headings)
    const body = element('tbody', null, table)
    for (const item of prescription.items ?? []) {
      const row = element('tr', null, body)
      const medication = element('td', null, row)
      element('strong', item.medicationName, medication)
      if (item.instructions) element('small', item.instructions, medication)
      for (const value of [item.dose, item.frequency, item.duration, item.quantity == null ? '—' : `${item.quantity} ${item.unit ?? ''}`.trim()]) element('td', value, row)
    }
    element('footer', messages.datesAndTimesAreShownInClinicTime)
    printWindow.addEventListener('afterprint', cleanup, { once: true })
    // Fallback cleanup for browsers that do not dispatch afterprint.
    expiry = setTimeout(cleanup, 300_000)
    await doc.fonts.ready
    await new Promise(resolve => printWindow.requestAnimationFrame(() => printWindow.requestAnimationFrame(resolve)))
    printWindow.focus()
    printWindow.print()
  } catch (error) {
    cleanup()
    throw error
  }
}
