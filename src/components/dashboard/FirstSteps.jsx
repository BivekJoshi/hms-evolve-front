import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined'
import Panel from '../common/Panel.jsx'
import { FIRST_STEPS } from '../../constants/setup.js'
import { readSaved, save } from '../../helper/savedChoice.js'
import { useHospitalOverview } from '../../hooks/useKyb.js'
import { tokens } from '../../theme/tokens.js'

/** What a new hospital still has to set up, for its admin. It goes once everything is there, or once the admin has no use for it. */
function FirstSteps() {
  const { data } = useHospitalOverview()
  const key = `hms.firstSteps.${data?.hospital.id}`
  const [isHidden, setIsHidden] = useState(false)
  const left = data?.setup.filter((step) => !step.isDone) ?? []
  if (left.length === 0 || isHidden || readSaved(key)) return null

  const hide = () => {
    save(key, 'hidden')
    setIsHidden(true)
  }

  return (
    <Box sx={{ mb: 2.5 }}>
      <Panel
        title="Set up your hospital"
        note={`${data.setup.length - left.length} of ${data.setup.length} done. Leave out what your hospital doesn’t have.`}
        action={<Button size="small" onClick={hide}>Hide this list</Button>}
      >
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.25, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 270px), 1fr))' }}>
          {left.map((step) => {
            const { label, text, to } = FIRST_STEPS[step.key]
            return (
              <Box key={step.key} component="li" sx={{ display: 'grid' }}>
                <Box component={RouterLink} to={to} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1.75, py: 1.25, border: `1px solid ${tokens.line}`, borderRadius: 1, color: 'text.primary', textDecoration: 'none', '&:hover': { bgcolor: tokens.wash }, '&:focus-visible': { outline: `3px solid ${tokens.amber}`, outlineOffset: 2 } }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: '0.9375rem', fontWeight: 600 }}>{label}</Typography>
                    <Typography variant="body2" color="textSecondary">{text}</Typography>
                  </Box>
                  <ArrowForwardOutlined fontSize="small" sx={{ ml: 'auto', color: 'text.secondary' }} />
                </Box>
              </Box>
            )
          })}
        </Box>
      </Panel>
    </Box>
  )
}

export default FirstSteps
