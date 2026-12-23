import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import { GENDER_LABELS } from '../../constants/booking.js'
import { tokens } from '../../theme/tokens.js'
import { describeAge } from '../../utils/hospitalTime.js'

/** Who the booking is for, with enough to tell two people of one name apart. */
function ChosenPatient({ patient, onClear }) {
  const facts = [`No. ${patient.patientNo}`, patient.oldNumber && `Old no. ${patient.oldNumber}`, describeAge(patient), GENDER_LABELS[patient.gender], patient.phone, patient.address]
  return (
    <Paper variant="outlined" sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, borderRadius: 4, borderColor: tokens.ward, boxShadow: `0 0 0 1px ${tokens.ward}` }}>
      <Box aria-hidden sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: tokens.ward, color: tokens.onWard }}>
        <CheckOutlined fontSize="small" />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.4, overflowWrap: 'anywhere' }}>{patient.name}</Typography>
        <Typography variant="body2" color="textSecondary">{facts.filter(Boolean).join(' · ')}</Typography>
      </Box>
      <Button onClick={onClear} sx={{ flexShrink: 0 }}>Change</Button>
    </Paper>
  )
}

export default ChosenPatient
