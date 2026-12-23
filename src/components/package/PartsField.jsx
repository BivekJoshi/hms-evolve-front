import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import ItemPicker from '../order/ItemPicker.jsx'
import { PART_KINDS } from '../../constants/packages.js'
import { useServices } from '../../hooks/useBilling.js'
import { useStudies } from '../../hooks/useImaging.js'
import { useLabTests } from '../../hooks/useLab.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/** The price list is short and comes whole, so it is searched here. */
function useServicePage({ search = '' }) {
  const query = useServices()
  const wanted = search.toLowerCase()
  return { ...query, data: query.data && { rows: query.data.filter((item) => item.isActive && item.name.toLowerCase().includes(wanted)) } }
}

const LISTS = {
  LAB: { useItems: useLabTests, emptyText: 'No lab tests yet. Add them under Lab tests.' },
  IMAGING: { useItems: useStudies, emptyText: 'No X-rays or scans yet. Add them under X-rays and scans.' },
  SERVICE: { useItems: useServicePage, emptyText: 'The price list is empty. Add services under Prices and tax.' },
}

/** What is in a package, `[{ kind, id, name, price, quantity, isActive }]`, by kind, each with a box to add more. */
function PartsField({ parts, onChange }) {
  const remove = (part) => onChange(parts.filter((item) => item !== part))
  const setQuantity = (part, quantity) => onChange(parts.map((item) => (item === part ? { ...item, quantity } : item)))

  return Object.entries(PART_KINDS).map(([kind, { one, many }]) => {
    const own = parts.filter((part) => part.kind === kind)
    return (
      <Box key={kind} component="section" sx={{ mt: 3 }}>
        <Typography variant="h3" component="h2" sx={{ mb: 1 }}>{many}</Typography>
        {own.map((part) => (
          <Box key={part.id} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1.5, py: 0.75, borderBottom: `1px solid ${tokens.line}` }}>
            <Typography sx={{ flex: '1 1 90px', minWidth: 0, overflowWrap: 'anywhere' }}>{part.name}</Typography>
            {kind === 'SERVICE' && (
              <TextField
                type="number"
                size="small"
                value={part.quantity}
                onChange={(event) => setQuantity(part, event.target.value)}
                slotProps={{ htmlInput: { min: 1, max: 1000, 'aria-label': `Quantity of ${part.name}` } }}
                sx={{ width: 84 }}
              />
            )}
            <Typography sx={{ fontWeight: 600, minWidth: { xs: 0, sm: 92 }, textAlign: 'right' }}>{formatMoney(part.price * (Number(part.quantity) || 0))}</Typography>
            <IconButton size="small" sx={{ ml: 'auto' }} onClick={() => remove(part)} aria-label={`Remove ${part.name}`}>
              <DeleteOutlined fontSize="small" />
            </IconButton>
            {!part.isActive && <Alert severity="warning" sx={{ flexBasis: '100%', my: 0.5 }}>No longer in use. Take it out, or the package can't be sold.</Alert>}
          </Box>
        ))}
        <Box sx={{ mt: 1.5 }}>
          <ItemPicker
            label={`Add ${one === 'X-ray or scan' ? 'an' : 'a'} ${one}`}
            describe={(item) => `${item.name} · ${formatMoney(item.price)}`}
            chosenIds={own.map((part) => part.id)}
            onChoose={({ id, name, price }) => onChange([...parts, { kind, id, name, price, quantity: 1, isActive: true }])}
            {...LISTS[kind]}
          />
        </Box>
      </Box>
    )
  })
}

export default PartsField
