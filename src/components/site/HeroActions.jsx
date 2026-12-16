import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

/** What most visitors come for: a doctor, and where the hospital is. `parts` are those the page has (helper/site.js). */
function HeroActions({ page, parts, sx }) {
  const WORDS = { doctors: page.doctors.length > 0 ? 'Find a doctor' : 'Our departments', contact: 'Where we are' }
  const actions = parts.filter(({ id }) => WORDS[id])
  if (actions.length === 0) return null
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, ...sx }}>
      {actions.map(({ id }, index) => <Button key={id} href={`#${id}`} size="large" variant={index === 0 ? 'contained' : 'outlined'}>{WORDS[id]}</Button>)}
    </Box>
  )
}

export default HeroActions
