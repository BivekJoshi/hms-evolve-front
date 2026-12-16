import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import ListSubheader from '@mui/material/ListSubheader'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { patientPath } from '../../constants/routes.js'
import { tokens } from '../../theme/tokens.js'

const address = (patientId, key) => patientPath(patientId, key === 'summary' ? undefined : key)

/** The sections of a record: down the side on a wide screen, one list to choose from on a small one. */
function RecordMenu({ patientId, groups, current, onChoose }) {
  return (
    <>
      <Box component="nav" aria-label="Patient record" sx={{ display: { xs: 'none', lg: 'block' }, position: 'sticky', top: 80, maxHeight: 'calc(100vh - 96px)', overflowY: 'auto' }}>
        {groups.map(({ label, sections }) => (
          <Box key={label} sx={{ mb: 1.75 }}>
            <Typography sx={{ px: 1.25, mb: 0.25, fontSize: '0.75rem', fontWeight: 600, color: 'text.secondary' }}>{label}</Typography>
            {sections.map((section) => {
              const isCurrent = section.key === current
              return (
                <ButtonBase
                  key={section.key}
                  component={RouterLink}
                  to={address(patientId, section.key)}
                  replace
                  aria-current={isCurrent ? 'page' : undefined}
                  sx={{
                    display: 'block',
                    width: '100%',
                    px: 1.25,
                    py: 0.75,
                    borderRadius: '6px',
                    textAlign: 'left',
                    fontSize: '0.875rem',
                    fontWeight: isCurrent ? 600 : 400,
                    color: isCurrent ? tokens.ward : 'text.primary',
                    bgcolor: isCurrent ? tokens.wardTint : 'transparent',
                    '&:hover': { bgcolor: isCurrent ? tokens.wardTint : 'action.hover' },
                    '&.Mui-focusVisible': { outline: `2px solid ${tokens.ward}`, outlineOffset: -2 },
                  }}
                >
                  {section.label}
                </ButtonBase>
              )
            })}
          </Box>
        ))}
      </Box>
      <TextField select fullWidth label="Show" value={current} onChange={(event) => onChoose(event.target.value)} sx={{ display: { lg: 'none' } }}>
        {groups.flatMap(({ label, sections }) => [
          <ListSubheader key={label}>{label}</ListSubheader>,
          ...sections.map((section) => <MenuItem key={section.key} value={section.key}>{section.label}</MenuItem>),
        ])}
      </TextField>
    </>
  )
}

export default RecordMenu
