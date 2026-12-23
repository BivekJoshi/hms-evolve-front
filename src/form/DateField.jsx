import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import { onSaving } from '../helper/halfDate.js'
import { fromParts, isOutside, toParts } from '../helper/nepaliParts.js'
import { useCalendar } from '../hooks/useCalendar.js'
import { formatDay, formatPastDay } from '../utils/hospitalTime.js'
import NepaliDateInput from './NepaliDateInput.jsx'

/** Below the field: what is wrong, or the hint; then the same day in the other calendar, and what can be done here. */
function Below({ text, other, actions }) {
  return (
    <>
      {text && <Box component="span" sx={{ display: 'block' }}>{text}</Box>}
      {/* Its line is kept free, so that nothing jumps when the date is whole. */}
      <Box component="span" sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5, minHeight: '1lh' }}>
        {other && <span>{other}</span>}
        {actions.filter(Boolean).map(({ label, ...action }) => (
          <Link key={label} component="button" type="button" underline="hover" {...action} sx={{ font: 'inherit', fontWeight: 600, '&:disabled': { color: 'text.disabled', pointerEvents: 'none' } }}>{label}</Link>
        ))}
      </Box>
    </>
  )
}

const CLEAR = { year: '', month: '', day: '', time: '' }

/** Year, month and day. The page only hears of a whole date, or of none once somebody has left half a one. */
function NepaliField({ type, value, onChange, min, max, error, helperText, hasSwitch, onSwitch, sx, ...props }) {
  const limits = { hasTime: type === 'datetime-local', min, max }
  const [typed, setTyped] = useState(null) // the parts, while somebody is typing
  const [last, setLast] = useState(value)
  const [isInside, setIsInside] = useState(false)
  const [isStopped, setIsStopped] = useState(false)
  const first = useRef(null)

  const own = typed && fromParts(typed, limits)

  // It now has another value, typed here or set by a button beside it: that is what it shows. Only half a date stays, which is no value.
  if (value !== last) {
    setLast(value)
    if (value || !own?.problem) setTyped(null)
  }

  // Some pages need a day and keep theirs. Then half a date is gone once it is left, as in the browser's own field.
  const isTyped = own && (isInside || !own.problem || !value)
  const date = isTyped ? own : { value, day: value.slice(0, 10) }
  const mayGoOn = date.isHalf || (!date.isNoYear && typed?.day.length < 2 && Number(typed.day) < 4)
  const problem = isInside && !isStopped && mayGoOn ? undefined : date.problem
  const isWhole = !date.problem

  const take = (changed) => {
    const next = { ...(isTyped ? typed : toParts(value)), ...changed }
    const read = fromParts(next, limits)
    setTyped(next)
    setIsStopped(false)
    if (!read.problem && read.value !== value) onChange(read.value)
  }

  const clear = () => {
    take(CLEAR)
    first.current?.focus()
  }

  const enter = () => {
    if (!isTyped) setTyped(null)
    setIsInside(true)
  }

  const leave = () => {
    setIsInside(false)
    if (!isWhole && value) onChange('')
  }

  useEffect(() => {
    if (isWhole) return undefined
    return onSaving(first.current?.form, (event) => {
      event.preventDefault()
      event.stopPropagation()
      setIsStopped(true)
      first.current?.focus()
    })
  }, [isWhole])

  return (
    <TextField
      {...props}
      value={value}
      error={Boolean(problem) || error}
      helperText={
        <Below
          text={problem || helperText}
          other={date.day && !problem && formatDay(date.day, 'AD')}
          actions={[
            date.isHalf && problem && { label: 'Clear', onClick: clear },
            (hasSwitch || date.isNoYear) && { label: 'Type the English date', onClick: onSwitch },
          ]}
        />
      }
      inputRef={first}
      onFocus={enter}
      onBlur={leave}
      sx={{ minWidth: 'min-content', ...sx }}
      slotProps={{
        inputLabel: { shrink: true },
        input: { inputComponent: NepaliDateInput },
        htmlInput: { parts: isTyped ? typed : toParts(value), onType: take, hasTime: limits.hasTime },
        formHelperText: { sx: { width: 0, minWidth: 'calc(100% - 28px)' } }, // as wide as the field, however long the text
      }}
    />
  )
}

/** The browser's own field. With a switch, the Nepali date stands below it. */
function EnglishField({ type, value, onChange, min, max, helperText, hasSwitch, onSwitch, ...props }) {
  const hasNepali = !isOutside(value)
  return (
    <TextField
      {...props}
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      helperText={hasSwitch ? <Below text={helperText} other={value && hasNepali && `${formatPastDay(value.slice(0, 10), 'BS')} BS`} actions={[{ label: 'Type the Nepali date', onClick: onSwitch, disabled: !hasNepali }]} /> : helperText}
      slotProps={{ inputLabel: { shrink: true }, htmlInput: { min, max } }}
    />
  )
}

/**
 * A day, or with `type="datetime-local"` a day and a time, typed in the calendar this person
 * chose. Its value, what `onChange(value)` gets, and `min` and `max` are always English,
 * "2026-12-23" or "2026-12-23T09:30", and '' while there is no whole date. `bothCalendars` is
 * for a birthday, which people often know in the other calendar: a switch lets them type it so.
 * `englishFirst` is for what stands on a pack, an expiry date: with Nepali dates it still
 * starts in English, as it is printed.
 */
function DateField({ type = 'date', bothCalendars = false, englishFirst = false, ...props }) {
  const chosen = useCalendar()
  const [own, setOwn] = useState(englishFirst ? 'AD' : null) // the calendar of this field alone
  const [hasSwitched, setHasSwitched] = useState(false)

  // The table of Nepali dates ends in 2090 BS. A day outside it is shown in English, and stays so while it is typed.
  if (own !== 'AD' && isOutside(props.value)) setOwn('AD')

  const calendar = own ?? chosen
  const Field = calendar === 'BS' ? NepaliField : EnglishField
  const change = () => {
    setOwn(calendar === 'BS' ? 'AD' : 'BS')
    setHasSwitched(true)
  }
  const hasSwitch = bothCalendars || (chosen === 'BS' && own !== null)
  return <Field {...props} type={type} autoFocus={hasSwitched || props.autoFocus} hasSwitch={hasSwitch} onSwitch={change} />
}

export default DateField
