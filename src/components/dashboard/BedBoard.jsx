import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import { BED_LOOK, lookOf } from '../../constants/admission.js'
import { admissionPath, ROUTES } from '../../constants/routes.js'
import { useWards } from '../../hooks/useWards.js'
import { tokens } from '../../theme/tokens.js'

function Bed({ bed, look }) {
  const { label, fill, border, text } = BED_LOOK[look]
  const title = bed.patient ? `Bed ${bed.name}: ${bed.patient.name}${look === 'ready' ? ', ready to go home' : ''}` : `Bed ${bed.name}: ${label.toLowerCase()}`
  return (
    <Tooltip title={title}>
      <Box
        {...(bed.patient ? { component: RouterLink, to: admissionPath(bed.patient.admissionId) } : { role: 'img' })}
        aria-label={title}
        sx={{
          minWidth: 29,
          maxWidth: 72,
          height: 28,
          px: 0.5,
          display: 'grid',
          placeItems: 'center',
          overflow: 'hidden',
          border: `1px solid ${border}`,
          borderRadius: '5px',
          bgcolor: fill,
          color: text,
          fontSize: '0.75rem',
          fontWeight: 600,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          textDecoration: 'none',
          '&:focus-visible': { outline: `3px solid ${tokens.amber}`, outlineOffset: 2 },
        }}
      >
        {bed.name}
      </Box>
    </Tooltip>
  )
}

/** Every bed in the hospital at a glance, ward by ward. A taken one opens the stay. */
function BedBoard() {
  const { data: wards, isPending, error } = useWards()
  const open = wards?.filter((ward) => ward.isActive) ?? []
  const looks = new Set(open.flatMap((ward) => ward.beds.map((bed) => lookOf(bed, ward))))

  return (
    <Panel
      title="Beds"
      action={
        <Button size="small" component={RouterLink} to={ROUTES.BEDS} aria-label="Open Beds">
          {wards && open.length === 0 ? 'Set up wards' : 'Open board'}
        </Button>
      }
    >
      {isPending && <Skeleton variant="rounded" height={140} />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {wards && open.length === 0 && <Typography variant="body2" color="textSecondary">No wards yet. Once there are, their beds show here.</Typography>}
      <Box sx={{ display: 'grid', gap: 2 }}>
        {open.map((ward) => {
          const inUse = ward.beds.filter((bed) => bed.isActive)
          const free = inUse.filter((bed) => !bed.patient).length
          return (
            <Box key={ward.id}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.5, mb: 0.75 }}>
                <Typography noWrap sx={{ fontSize: '0.875rem', fontWeight: 600 }}>{ward.name}</Typography>
                <Typography variant="body2" color="textSecondary" sx={{ flexShrink: 0 }}>
                  {free} of {inUse.length} free
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {ward.beds.map((bed) => (
                  <Bed key={bed.id} bed={bed} look={lookOf(bed, ward)} />
                ))}
              </Box>
            </Box>
          )
        })}
      </Box>
      {looks.size > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, rowGap: 0.5, mt: 2.25, pt: 1.5, borderTop: `1px solid ${tokens.lineSoft}` }}>
          {Object.entries(BED_LOOK)
            .filter(([key]) => looks.has(key))
            .map(([key, { label, fill, border }]) => (
              <Typography key={key} component="span" variant="body2" color="textSecondary" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontSize: '0.78125rem' }}>
                <Box component="span" aria-hidden sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: fill, border: `1px solid ${border}` }} />
                {label}
              </Typography>
            ))}
        </Box>
      )}
    </Panel>
  )
}

export default BedBoard
