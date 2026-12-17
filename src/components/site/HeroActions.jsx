import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

/** What most visitors come for: a doctor, or else what happens when they come, and where the hospital is. `parts` are those the page has (helper/site.js). */
function HeroActions({ page, parts, sx }) {
  const find = (id) => parts.find((part) => part.id === id)
  const first = find('doctors') ? { id: 'doctors', label: page.doctors.length > 0 ? 'Find a doctor' : 'Our departments' } : find('steps')
  const actions = [first, find('contact') && { id: 'contact', label: 'Where we are' }].filter(Boolean)
  if (actions.length === 0) return null
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, ...sx }}>
      {actions.map(({ id, label }, index) => <Button key={id} href={`#${id}`} size="large" variant={index === 0 ? 'contained' : 'outlined'}>{label}</Button>)}
    </Box>
  )
}

export default HeroActions
