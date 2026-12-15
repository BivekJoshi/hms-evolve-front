import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import QrCode from './QrCode.jsx'
import { GENDER_LABELS, showCode } from '../../constants/booking.js'
import { fonts, tokens } from '../../theme/tokens.js'
import { ageFrom, formatDay, formatTime } from '../../utils/hospitalTime.js'

function Line({ label, children }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
      <Typography component="dt" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography component="dd" sx={{ m: 0, fontSize: '0.9rem', fontWeight: 600, textAlign: 'right', overflowWrap: 'anywhere' }}>
        {children}
      </Typography>
    </Box>
  )
}

/**
 * What the patient takes away. The QR code holds only the booking code. Sized for
 * an 80 mm receipt printer; it prints on ordinary paper as well.
 */
function Ticket({ appointment, hospitalName }) {
  const { patient, doctor, department, tokenNo, isWalkIn } = appointment
  const age = ageFrom(patient.dateOfBirth)

  return (
    <Paper
      variant="outlined"
      component="article"
      aria-label="Appointment ticket"
      sx={{
        p: 2.5,
        width: '100%',
        maxWidth: 340,
        borderColor: tokens.line,
        borderRadius: 3,
        '@media print': { border: 0, p: 0, maxWidth: '72mm', mx: 'auto' },
      }}
    >
      <Box sx={{ textAlign: 'center', pb: 2, borderBottom: `1px dashed ${tokens.line}` }}>
        <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{hospitalName}</Typography>
        <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>Appointment ticket</Typography>
      </Box>

      {tokenNo && (
        <Box sx={{ textAlign: 'center', py: 1.5, borderBottom: `1px dashed ${tokens.line}` }}>
          <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>Token number</Typography>
          <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '3.5rem', lineHeight: 1 }}>{tokenNo}</Typography>
        </Box>
      )}

      <Box component="dl" sx={{ m: 0, py: 2, display: 'grid', gap: 0.75 }}>
        <Line label="Patient">{patient.name}</Line>
        <Line label="Patient no.">{patient.patientNo}</Line>
        <Line label="Age / gender">{[age === null ? null : `${age} y`, GENDER_LABELS[patient.gender]].filter(Boolean).join(' / ')}</Line>
        <Line label="Doctor">{doctor.name}</Line>
        {(department || doctor.specialty) && <Line label="Department">{department?.name ?? doctor.specialty}</Line>}
        <Line label="Date">{formatDay(appointment.startsAt)}</Line>
        <Line label="Time">{isWalkIn ? 'Walk-in, by token' : formatTime(appointment.startsAt)}</Line>
      </Box>

      <Box sx={{ textAlign: 'center', pt: 2, borderTop: `1px dashed ${tokens.line}` }}>
        <QrCode value={appointment.bookingCode} />
        <Typography sx={{ fontFamily: fonts.mono, fontSize: '1.25rem', fontWeight: 600, letterSpacing: '0.08em' }}>
          {showCode(appointment.bookingCode)}
        </Typography>
        <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', mt: 0.5 }}>
          {tokenNo ? 'Please wait until your token number is called.' : 'Show this ticket at the front desk when you arrive.'}
        </Typography>
      </Box>
    </Paper>
  )
}

export default Ticket
