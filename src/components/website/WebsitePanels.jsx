import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import FormControlLabel from '@mui/material/FormControlLabel'
import InputAdornment from '@mui/material/InputAdornment'
import Link from '@mui/material/Link'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined'
import Panel from '../common/Panel.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { addressOf, USES_ADDRESSES } from '../../config/env.js'
import { ROUTES } from '../../constants/routes.js'
import { CONTACT_FIELDS } from '../../constants/website.js'
import { useLetterhead } from '../../hooks/useLetterhead.js'
import { SITE_COLORS } from '../../theme/siteColors.js'
import { fonts, tokens } from '../../theme/tokens.js'

/** Where the page is. The name in front can be changed, where hospitals have addresses of their own. */
export function AddressPanel({ slug, savedSlug, onChange }) {
  const [copied, setCopied] = useState(false)
  const address = USES_ADDRESSES ? addressOf(savedSlug) : window.location.origin

  return (
    <Panel title="Address" note={USES_ADDRESSES ? 'Your page, and where your staff sign in and work.' : 'Where patients and staff find you.'}>
      <Typography sx={{ mb: 1.5, p: 1.5, fontFamily: fonts.mono, fontSize: '0.85rem', overflowWrap: 'anywhere', border: `1px solid ${tokens.line}`, borderRadius: 1, bgcolor: tokens.wash }}>{address}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button variant="outlined" startIcon={<OpenInNewOutlined />} href={address} target="_blank" rel="noopener">Open</Button>
        <Button color="inherit" onClick={() => navigator.clipboard.writeText(address).then(() => setCopied(true))}>{copied ? 'Copied' : 'Copy address'}</Button>
      </Box>
      {USES_ADDRESSES && (
        <TextField
          label="Name in the address"
          value={slug}
          onChange={({ target }) => onChange('slug', target.value.toLowerCase().replace(/[\s.]+/g, '-'))}
          fullWidth
          sx={{ mt: 2.5 }}
          helperText={slug === savedSlug ? 'Small letters, digits and dashes.' : 'After saving, the old address stops working: tell your staff, and change it where you have printed it.'}
          slotProps={{
            htmlInput: { maxLength: 40, autoCapitalize: 'none', spellCheck: false },
            input: { endAdornment: <InputAdornment position="end">{addressOf(null).replace(/^https?:\/\//, '.')}</InputAdornment> },
          }}
        />
      )}
    </Panel>
  )
}

export function ColorPanel({ color, onChange }) {
  return (
    <Panel title="Colour" note={SITE_COLORS[color].label}>
      <Box role="radiogroup" aria-label="Colour" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
        {Object.entries(SITE_COLORS).map(([key, { label, main }]) => (
          <ButtonBase
            key={key}
            role="radio"
            aria-checked={key === color}
            aria-label={label}
            onClick={() => onChange('color', key)}
            sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: main, color: '#FFFFFF', ...(key === color && { outline: `2px solid ${tokens.ink}`, outlineOffset: 2 }) }}
          >
            {key === color && <CheckOutlined />}
          </ButtonBase>
        ))}
      </Box>
    </Panel>
  )
}

/** Name, logo, address and phone are the letterhead's; the rest is only for the page. */
export function ContactPanel({ values, onChange, disabled }) {
  const { data: letterhead } = useLetterhead()
  const known = letterhead && [letterhead.name, letterhead.address, letterhead.phone].filter(Boolean).join(', ')
  return (
    <Panel title="How to reach you" note={<>{known && `${known}. `}Your logo and phone number come from the <Link component={RouterLink} to={ROUTES.LETTERHEAD}>letterhead</Link>.</>}>
      <Box sx={{ pt: 1 }}><FormFieldGrid fields={CONTACT_FIELDS} values={values} onChange={onChange} disabled={disabled} /></Box>
    </Panel>
  )
}

const SHOWN_PARTS = [
  { name: 'showDoctors', label: 'Doctors and their hours', text: 'Names, qualifications, weekly hours, and who sees patients today.' },
  { name: 'showDepartments', label: 'Departments', text: 'Those that are in use.' },
]

/** What the page takes from the rest of the system, always up to date. */
export function ShownPanel({ values, onChange }) {
  return (
    <Panel title="Filled in by itself" note="Taken from your lists, so it is always up to date.">
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr' }, gap: 1.5 }}>
        {SHOWN_PARTS.map(({ name, label, text }) => (
          <Box key={name}>
            <FormControlLabel control={<Switch checked={values[name]} onChange={({ target }) => onChange(name, target.checked)} />} label={label} />
            <Typography variant="body2" color="textSecondary">{text}</Typography>
          </Box>
        ))}
      </Box>
    </Panel>
  )
}
