import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Dialog from '@mui/material/Dialog'
import InputBase from '@mui/material/InputBase'
import Typography from '@mui/material/Typography'
import useAutocomplete from '@mui/material/useAutocomplete'
import PersonalInjuryOutlined from '@mui/icons-material/PersonalInjuryOutlined'
import SearchOutlined from '@mui/icons-material/SearchOutlined'
import { GENDER_LABELS } from '../constants/booking.js'
import { patientPath } from '../constants/routes.js'
import { findPlaces, getPlaces } from '../helper/navigation.js'
import { isSearchShortcut, SEARCH_SHORTCUT } from '../helper/searchShortcut.js'
import { useAuth } from '../hooks/useAuth.js'
import { useDebouncedValue } from '../hooks/useDebouncedValue.js'
import { useRecords } from '../hooks/useRecords.js'
import { tokens } from '../theme/tokens.js'
import { ageFrom } from '../utils/hospitalTime.js'

const PATIENTS_SHOWN = 6

/** One letter fits half the hospital; one digit can be a patient number. */
const canFindPatient = (text) => text.length > 1 || /\d/.test(text)

/** Two people can share a name: enough to tell them apart. */
function patientNote({ patientNo, dateOfBirth, gender, phone, diedAt }) {
  const age = ageFrom(dateOfBirth)
  return [`No. ${patientNo}`, age !== null && `${age} years`, GENDER_LABELS[gender], phone, diedAt && 'Died'].filter(Boolean).join(' · ')
}

/** The patients that match, if this person may open records. Never those of an earlier search: Enter would open the wrong one. */
function usePatientSearch(typed) {
  const { hospital, can } = useAuth()
  const isAllowed = hospital?.status === 'ACTIVE' && can('record:view')
  const settled = useDebouncedValue(typed, 200)
  const { data, error, isPlaceholderData } = useRecords(
    { search: settled, pageSize: PATIENTS_SHOWN },
    { enabled: isAllowed && canFindPatient(settled) },
  )
  const isAsked = isAllowed && canFindPatient(typed)
  const isCurrent = settled === typed && !isPlaceholderData
  const found = isAsked && isCurrent ? data : null

  return {
    isAllowed,
    patients: found?.rows ?? [],
    total: found?.total ?? 0,
    error: isAsked && isCurrent ? error : null,
    isLooking: isAsked && !found && !(isCurrent && error),
  }
}

function Option({ option, ...props }) {
  const Icon = option.icon
  return (
    <Box
      component="li"
      {...props}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        px: 1,
        py: 0.75,
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '0.9rem',
        '&.Mui-focused': { bgcolor: tokens.wardTint },
        '&.Mui-focused .hms-option-icon': { color: 'primary.main' },
      }}
    >
      <Icon aria-hidden className="hms-option-icon" sx={{ flexShrink: 0, fontSize: 20, color: 'text.secondary' }} />
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{option.label}</Box>
        {option.note && <Typography variant="body2" color="textSecondary">{option.note}</Typography>}
      </Box>
    </Box>
  )
}

function SearchDialog({ onClose }) {
  const { user, hospital, can } = useAuth()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const typed = text.trim()
  const { isAllowed, patients, total, error, isLooking } = usePatientSearch(typed)

  const places = getPlaces({ user, hospital, can })
  const options = typed
    ? [
        ...findPlaces(places, typed).map((place) => ({ ...place, group: 'Pages' })),
        ...patients.map((patient) => ({ group: 'Patients', label: patient.name, note: patientNote(patient), icon: PersonalInjuryOutlined, to: patientPath(patient.id) })),
      ]
    : places.map((place) => ({ ...place, group: place.section }))

  const { getRootProps, getInputProps, getListboxProps, getOptionProps, groupedOptions } = useAutocomplete({
    open: true,
    options,
    filterOptions: (all) => all,
    groupBy: (option) => option.group,
    // Also how it recognises the highlighted one when the list changes, so not the name: people share those.
    getOptionLabel: (option) => option.to,
    autoHighlight: true,
    value: null,
    inputValue: text,
    onInputChange: (event, value, reason) => {
      if (reason === 'input') setText(value)
    },
    onClose: (event, reason) => {
      if (reason === 'escape') onClose()
    },
    onChange: (event, option) => {
      if (!option) return
      onClose()
      navigate(option.to)
    },
  })

  const what = isAllowed ? 'Search pages, or a patient by name, phone or number' : 'Search pages'

  let status = ''
  if (isLooking) status = 'Looking for patients…'
  else if (total > patients.length) status = `${patients.length} of ${total} patients. Type more to narrow it down.`
  else if (!options.length && !error) status = 'Nothing matches this search.'

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-label="Quick search"
      sx={{ '& .MuiDialog-container': { alignItems: 'flex-start' } }}
      slotProps={{ paper: { sx: { mt: { xs: 2, sm: '12vh' }, mx: 2, width: 'calc(100% - 32px)', maxHeight: { xs: 'calc(100% - 32px)', sm: '70vh' } } } }}
    >
      <Box {...getRootProps()} sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <InputBase
          autoFocus
          placeholder={what}
          startAdornment={<SearchOutlined aria-hidden sx={{ mr: 1.25, fontSize: 22, color: 'text.secondary' }} />}
          slotProps={{ input: { ...getInputProps(), role: 'combobox', 'aria-label': what } }}
          sx={{ flexShrink: 0, px: 2, minHeight: 56, fontSize: '1rem', borderBottom: `1px solid ${tokens.line}` }}
        />

        {groupedOptions.length > 0 && (
          <Box
            component="ul"
            {...getListboxProps()}
            aria-labelledby={undefined}
            aria-label="Results"
            sx={{ position: 'relative', flex: '0 1 auto', overflowY: 'auto', listStyle: 'none', m: 0, px: 1, py: 1, scrollbarWidth: 'thin' }}
          >
            {groupedOptions.map(({ key, index, group, options: members }) => (
              <Box component="li" role="presentation" key={key} sx={{ '&:not(:first-of-type)': { mt: 1 } }}>
                <Typography id={`quick-search-group-${key}`} component="div" sx={{ px: 1, py: 0.5, fontSize: '0.75rem', fontWeight: 600, color: 'text.secondary' }}>
                  {group}
                </Typography>
                <Box component="ul" role="group" aria-labelledby={`quick-search-group-${key}`} sx={{ listStyle: 'none', m: 0, p: 0 }}>
                  {members.map((option, offset) => {
                    const { key: optionKey, ...props } = getOptionProps({ option, index: index + offset })
                    return <Option key={optionKey} option={option} {...props} />
                  })}
                </Box>
              </Box>
            ))}
          </Box>
        )}

        {error && <Alert severity="error" sx={{ flexShrink: 0, mx: 2, my: 1.5 }}>Patients could not be searched. {error.message}</Alert>}
        <Typography role="status" variant="body2" color="textSecondary" sx={{ flexShrink: 0, px: 2, py: status ? 1.5 : 0 }}>
          {status}
        </Typography>
      </Box>
    </Dialog>
  )
}

/**
 * Ctrl+K from anywhere in the signed-in app, or the button in the top bar: go to a
 * page, start something, or open a patient. Lists only what this person may open.
 */
function QuickSearch() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isSearchShortcut(event)) return
      event.preventDefault() // the browser would go to its own search
      if (event.repeat) return
      // Leaving from an open form would lose what is typed in it.
      const isBusy = Boolean(document.querySelector('.MuiModal-root'))
      setIsOpen((current) => !current && !isBusy)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <>
      <ButtonBase
        onClick={() => setIsOpen(true)}
        aria-label="Quick search"
        aria-haspopup="dialog"
        aria-keyshortcuts={SEARCH_SHORTCUT.aria}
        sx={{
          gap: 1,
          height: 36,
          minWidth: 36,
          px: { xs: 1, md: 1.25 },
          borderRadius: '8px',
          border: { xs: 0, md: `1px solid ${tokens.lineStrong}` },
          color: 'text.secondary',
          fontFamily: 'fontFamily',
          fontSize: '0.875rem',
          '&:hover': { bgcolor: tokens.linen },
        }}
      >
        <SearchOutlined sx={{ fontSize: { xs: 22, md: 18 } }} />
        <Box component="span" sx={{ display: { xs: 'none', md: 'block' }, minWidth: { lg: 96 }, textAlign: 'left' }}>Search</Box>
        <Box
          component="kbd"
          sx={{ display: { xs: 'none', md: 'block' }, px: 0.75, borderRadius: '4px', border: `1px solid ${tokens.line}`, bgcolor: tokens.wash, fontFamily: 'inherit', fontSize: '0.75rem', lineHeight: 1.6 }}
        >
          {SEARCH_SHORTCUT.label}
        </Box>
      </ButtonBase>
      {/* Only while open, so that it starts empty. */}
      {isOpen && <SearchDialog onClose={() => setIsOpen(false)} />}
    </>
  )
}

export default QuickSearch
