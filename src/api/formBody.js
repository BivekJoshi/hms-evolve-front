/** As a form when there is a file in it, else as JSON. Blank fields are left out of a form: there they would be words. */
export function toBody(values) {
  if (!values || !Object.values(values).some((value) => value instanceof File)) return values
  const form = new FormData()
  for (const [name, value] of Object.entries(values)) if (value !== null && value !== '') form.append(name, value)
  return form
}
