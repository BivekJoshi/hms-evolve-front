import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { woundPhotoUrl } from '../../api/records.js'
import { CLOSE_WOUND_FIELDS, WOUND_FIELDS, WOUND_FLUID, WOUND_KINDS, woundCheckFields } from '../../constants/record.js'
import { tokens } from '../../theme/tokens.js'
import { formatPastDay, formatPastMoment, hospitalDay } from '../../utils/hospitalTime.js'

const STATE = { HEALED: { label: 'Healed', color: 'success' }, LATE: { label: 'Look at it again', color: 'warning' } }

const sizeOf = ({ length, width, depth }) => {
  const sides = [length, width, depth].filter((side) => side !== null)
  return sides.length > 0 && `${sides.join(' × ')} mm`
}

/** One look at a wound: the photo on the left, how it was and what was done beside it. */
function WoundLook({ patientId, woundId, check, isFirst }) {
  const facts = [sizeOf(check), check.stage && `stage ${check.stage}`, check.fluid && WOUND_FLUID[check.fluid].toLowerCase()].filter(Boolean).join(', ')
  return (
    <Box component="li" sx={{ display: 'flex', gap: 2, py: 1.5, borderTop: isFirst ? 'none' : `1px solid ${tokens.lineSoft}` }}>
      {check.hasPhoto && (
        <Link href={woundPhotoUrl(patientId, woundId, check.id)} target="_blank" rel="noopener" sx={{ flexShrink: 0 }}>
          <Box
            component="img"
            crossOrigin="use-credentials" // asks as our own page: the API refuses to be shown on others
            src={woundPhotoUrl(patientId, woundId, check.id)}
            alt={`The wound on ${formatPastDay(check.createdAt)}`}
            loading="lazy"
            sx={{ display: 'block', width: 88, height: 88, objectFit: 'cover', borderRadius: 1, border: `1px solid ${tokens.line}`, bgcolor: tokens.wash }}
          />
        </Link>
      )}
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600 }}>{facts ? facts[0].toUpperCase() + facts.slice(1) : check.looks ?? 'Looked at'}</Typography>
        {facts && check.looks && <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>{check.looks}</Typography>}
        {check.dressing && <Typography variant="body2">Dressing: {check.dressing}</Typography>}
        <Typography variant="body2" color="textSecondary">
          {check.checkedBy}, {formatPastMoment(check.createdAt)}
          {check.nextOn && ` · look again ${formatPastDay(check.nextOn)}`}
        </Typography>
      </Box>
    </Box>
  )
}

/** Each wound with every look at it, the latest first, so healing can be followed. */
function WoundsPanel({ patientId, wounds, ask }) {
  const today = hospitalDay()
  const add = () => ask({ title: 'Add a wound', fields: WOUND_FIELDS, change: (values) => ({ part: 'wounds', values }), submitLabel: 'Add wound' })
  const look = (wound) =>
    ask({
      title: `${WOUND_KINDS[wound.kind]}, ${wound.place}`,
      fields: woundCheckFields(wound.kind),
      change: (values) => ({ part: `wounds/${wound.id}/checks`, values }),
      submitLabel: 'Save',
    })
  const close = (wound) =>
    ask({ title: `Close ${wound.place}?`, fields: CLOSE_WOUND_FIELDS, change: (values) => ({ part: `wounds/${wound.id}/close`, values }), submitLabel: 'Close wound' })

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Typography color="textSecondary">{wounds.length ? 'Write down how it looks at every change of dressing.' : 'No wounds on record.'}</Typography>
        <Button variant="contained" onClick={add} sx={{ flexShrink: 0 }}>Add a wound</Button>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 2.5, alignItems: 'start' }}>
        {wounds.map((wound) => {
          const isDue = !wound.closedAt && wound.checks[0]?.nextOn && wound.checks[0].nextOn <= today
          return (
            <Panel
              key={wound.id}
              title={wound.place}
              note={[WOUND_KINDS[wound.kind], `since ${formatPastDay(wound.since ?? wound.createdAt)}`, wound.closedAt && `healed ${formatPastDay(wound.closedAt)}`].filter(Boolean).join(', ')}
              action={
                wound.closedAt ? (
                  <StatusChip status="HEALED" meta={STATE} />
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {isDue && <StatusChip status="LATE" meta={STATE} />}
                    <Button size="small" color="inherit" onClick={() => close(wound)}>Close</Button>
                    <Button size="small" variant="outlined" onClick={() => look(wound)}>Add a look</Button>
                  </Box>
                )
              }
            >
              {wound.checks.length === 0 && <Typography color="textSecondary">Nobody has written down how it looks yet.</Typography>}
              <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
                {wound.checks.map((check, index) => (
                  <WoundLook key={check.id} patientId={patientId} woundId={wound.id} check={check} isFirst={index === 0} />
                ))}
              </Box>
            </Panel>
          )
        })}
      </Box>
    </>
  )
}

export default WoundsPanel
