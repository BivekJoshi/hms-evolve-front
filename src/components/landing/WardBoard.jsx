import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import useWardBoard from '../../hooks/useWardBoard.js'
import { BED_STATUS as STATUS } from '../../constants/wardBoard.js'
import { fonts, tokens } from '../../theme/tokens.js'

function WardBoard() {
  const { beds, counts, lastUpdate } = useWardBoard()

  return (
    <Paper
      component="figure"
      aria-label="Example ward board showing bed status for ward 3B"
      variant="outlined"
      sx={{
        m: 0,
        p: { xs: 2, sm: 2.5 },
        borderColor: tokens.line,
        borderRadius: 3,
        boxShadow: '0 1px 0 rgba(20, 35, 43, 0.04), 0 24px 48px -28px rgba(20, 35, 43, 0.35)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 1,
          mb: 2,
        }}
      >
        <Typography variant="overline" sx={{ color: 'text.primary' }}>
          Ward 3B · General medicine
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          {Object.entries(STATUS).map(([key, status]) => (
            <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '2px', bgcolor: status.bar }} />
              <Typography sx={{ fontFamily: fonts.mono, fontSize: '0.75rem', color: 'text.secondary' }}>
                {status.label} {counts[key] || 0}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(3, 1fr)', sm: 'repeat(4, 1fr)' },
          gap: 1,
        }}
      >
        {beds.map((bed) => {
          const status = STATUS[bed.status]
          return (
            <Box
              key={bed.bed}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                px: 1.25,
                pt: 1.5,
                pb: 1.25,
                borderRadius: 1.5,
                border: `1px ${bed.status === 'free' ? 'dashed' : 'solid'}`,
                borderColor: bed.status === 'free' ? tokens.ward : tokens.line,
                bgcolor: status.bg,
                transition: 'background-color 400ms ease, border-color 400ms ease',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: '0 0 auto 0',
                  height: 4,
                  bgcolor: status.bar,
                  transition: 'background-color 400ms ease',
                },
              }}
            >
              <Typography sx={{ fontFamily: fonts.mono, fontSize: '0.7rem', color: 'text.secondary' }}>
                {bed.bed}
              </Typography>
              <Typography
                sx={{
                  fontFamily: fonts.display,
                  fontStretch: '78%',
                  fontWeight: 700,
                  fontSize: '1.5rem',
                  lineHeight: 1.1,
                  color: status.text,
                  minHeight: '1.65rem',
                }}
              >
                {bed.patient || '—'}
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: status.text }}>
                {status.label}
              </Typography>
            </Box>
          )
        })}
      </Box>

      <Box
        component="figcaption"
        sx={{
          mt: 2,
          pt: 1.5,
          borderTop: `1px solid ${tokens.line}`,
          display: 'flex',
          gap: 1,
          alignItems: 'center',
        }}
      >
        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: tokens.ward, flexShrink: 0 }} />
        <Typography sx={{ fontFamily: fonts.mono, fontSize: '0.75rem', color: 'text.secondary' }}>
          {lastUpdate}
        </Typography>
      </Box>
    </Paper>
  )
}

export default WardBoard
