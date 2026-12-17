import { useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import { useLinkTargets } from '../../hooks/useWebsiteContent.js'

const ELSEWHERE = [
  { value: 'web', label: 'Another website', group: 'Elsewhere', field: 'Address', start: '', placeholder: 'https://…' },
  { value: 'tel', label: 'A phone number', group: 'Elsewhere', field: 'Phone number', start: 'tel:' },
  { value: 'mail', label: 'An email address', group: 'Elsewhere', field: 'Email', start: 'mailto:' },
]

const kindOf = (to) => {
  if (!to) return null
  if (to.startsWith('tel:')) return 'tel'
  if (to.startsWith('mailto:')) return 'mail'
  return to === 'news' || to.startsWith('#') || to.startsWith('page:') ? to : 'web'
}

/** A link's words and where it leads: `value` is `{ label, to }`, or null for none. `wordsLabel` names its words. */
function LinkField({ value, onChange, wordsLabel = 'Words on the link' }) {
  const { targets: own, isRead } = useLinkTargets()
  const targets = [...own, ...ELSEWHERE]
  const { label = '', to = '' } = value ?? {}
  const [kind, setKind] = useState(() => kindOf(to)) // what is typed must not turn an address into something else
  const other = ELSEWHERE.find((option) => option.value === kind)
  const chosenOne = targets.find((option) => option.value === kind) ?? null
  const isGone = isRead && kind !== null && !chosenOne
  const change = (changes) => onChange({ label: label ?? '', to: to ?? '', ...changes })

  const choose = (event, option) => {
    setKind(option?.value ?? null)
    const isOwn = option && !option.field
    change({ to: isOwn ? option.value : '', ...(!label && isOwn && { label: option.label.replace(/ \(not published yet\)$/, '') }) })
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: `repeat(${other ? 3 : 2}, minmax(0, 1fr))` }, gap: 1.5 }}>
      <TextField label={wordsLabel} value={label ?? ''} onChange={({ target }) => change({ label: target.value })} slotProps={{ htmlInput: { maxLength: 60 } }} />
      <Autocomplete
        options={targets}
        groupBy={(option) => option.group}
        getOptionKey={(option) => option.value}
        value={chosenOne}
        isOptionEqualToValue={(option, chosen) => option.value === chosen.value}
        onChange={choose}
        renderInput={(inputProps) => <TextField {...inputProps} label="Leads to" error={isGone} helperText={isGone ? 'This page was deleted. Choose another.' : undefined} />}
      />
      {other && (
        <TextField
          label={other.field}
          placeholder={other.placeholder}
          value={(to ?? '').slice(other.start.length)}
          onChange={({ target }) => change({ to: target.value.trim() && `${other.start}${target.value.trim()}` })}
          slotProps={{ htmlInput: { maxLength: 490, autoCapitalize: 'none', spellCheck: false } }}
        />
      )}
    </Box>
  )
}

export default LinkField
