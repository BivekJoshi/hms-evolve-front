import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import { tokens } from '../../theme/tokens.js'

// The real radio stays in the page for keyboards and screen readers; the card is its label.
const hiddenInput = { position: 'absolute', opacity: 0, width: 1, height: 1, margin: 0, pointerEvents: 'none' }

function ChoiceCard({ name, value, icon: Icon, aside: Aside, title, highlight, lines = [], selected, onSelect }) {
  return (
    <Box
      component="label"
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        p: 2,
        borderRadius: 4,
        border: `1px solid ${selected ? tokens.ward : tokens.line}`,
        bgcolor: tokens.surface,
        boxShadow: selected ? `0 0 0 1px ${tokens.ward}, 0 6px 16px -10px ${tokens.ward}` : '0 1px 2px rgba(20, 35, 43, 0.05)',
        cursor: 'pointer',
        transition: 'border-color 120ms, box-shadow 120ms',
        '&:hover': { borderColor: tokens.ward },
        '&:focus-within:has(:focus-visible)': { outline: `3px solid ${tokens.amber}`, outlineOffset: 2 },
      }}
    >
      <input type="radio" name={name} value={value} checked={selected} onChange={onSelect} style={hiddenInput} />
      <Box
        aria-hidden
        sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: selected ? tokens.ward : tokens.wardTint, color: selected ? tokens.onWard : tokens.ward }}
      >
        {selected ? <CheckOutlined fontSize="small" /> : <Icon fontSize="small" />}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.4, overflowWrap: 'anywhere' }}>{title}</Typography>
        {highlight && <Typography variant="body2" sx={{ color: tokens.ward, fontWeight: 600 }}>{highlight}</Typography>}
        {lines.map((line) => <Typography key={line} variant="body2" color="textSecondary">{line}</Typography>)}
      </Box>
      {Aside && <Aside fontSize="small" aria-hidden sx={{ color: tokens.slate, mt: 0.25 }} />}
    </Box>
  )
}

/** Choose one of a few, each shown as a card. `options` are `{ key, title, highlight, lines }`, and `name` sets this choice apart from others on the page. */
function ChoiceCards({ name, label, icon, aside, options, value, onChange }) {
  return (
    <Box role="radiogroup" aria-label={label} sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: 1.5 }}>
      {options.map(({ key, ...option }) => (
        <ChoiceCard key={key} name={name} value={key} icon={icon} aside={aside} {...option} selected={key === value} onSelect={() => onChange(key)} />
      ))}
    </Box>
  )
}

export default ChoiceCards
