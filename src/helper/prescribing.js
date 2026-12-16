/** Whether a prescription may be saved as it is: nothing forbidden, and a reason where one is asked for. */
export const isAnswered = (warnings, reason) =>
  !warnings.some((warning) => warning.level === 'STOP') && (reason.trim() !== '' || !warnings.some((warning) => warning.level === 'REASON'))

/** What is on the form with a template added: its words below those already there, its medicines after the others. */
export const addTemplate = (values, template) => ({
  ...values,
  ...Object.fromEntries(
    Object.keys(values)
      .filter((name) => template[name])
      .map((name) => [name, [values[name].trim(), template[name]].filter(Boolean).join('\n')]),
  ),
})

const shorten = (text, length) => (text.length > length ? `${text.slice(0, length).trimEnd()}…` : text)

/** The first words of a template, to tell one from another. */
export const describeTemplate = ({ complaint, findings, diagnosis, advice, medicines }) =>
  [shorten([diagnosis, complaint, findings, advice].filter(Boolean).join(' · ').replaceAll('\n', ' '), 140), medicines.map((medicine) => medicine.name).join(', ')].filter(Boolean)
