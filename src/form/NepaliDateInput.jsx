import { useRef } from 'react'
import Box from '@mui/material/Box'
import { readNepaliDate } from '../helper/nepaliParts.js'
import { tokens } from '../theme/tokens.js'
import { toPlainDigits } from '../utils/format.js'
import { BS_MONTHS } from '../utils/nepaliDate.js'

const together = { display: 'inline-flex', alignItems: 'baseline', columnGap: 1 }
const style = {
  ...together,
  flexWrap: 'wrap',
  rowGap: 0.5,
  '& input, & select': { font: 'inherit', letterSpacing: 'inherit', color: 'inherit', background: 'none', border: 0, p: 0, m: 0, borderRadius: '4px' },
  '& input:focus-visible, & select:focus-visible': { outline: `2px solid ${tokens.wardTint}`, bgcolor: tokens.wardTint },
  '& input::placeholder': { color: tokens.slate, opacity: 1 },
  '& select': { cursor: 'pointer' },
  '& select[data-empty="true"]': { color: tokens.slate },
  '& :disabled': { cursor: 'default' },
}

/**
 * The year, month and day of a Nepali date, and the time if it has one, in the frame of a
 * TextField: its `inputComponent`. Typing goes on to the next part by itself, with ordinary
 * or Nepali digits, and the month takes its number as well as its name: 2083 9 8. A whole
 * date can be pasted. `onType` gets the parts that changed.
 */
function NepaliDateInput({ ref, id, className, parts, onType, hasTime, disabled, required, autoFocus, onFocus, onBlur, 'aria-invalid': isInvalid, 'aria-describedby': describedBy }) {
  const group = useRef(null)
  const keys = useRef('') // the digits typed since this part was entered
  const common = { disabled, required, autoComplete: 'off', 'aria-invalid': isInvalid, 'aria-describedby': describedBy }

  const move = (from, by) => {
    const all = [...group.current.querySelectorAll('input, select')]
    all[all.indexOf(from) + by]?.focus()
  }

  const enter = (event) => {
    keys.current = ''
    if (event.target.type === 'text') event.target.select()
    if (!event.currentTarget.contains(event.relatedTarget)) onFocus(event)
  }

  const leave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) onBlur(event)
  }

  const typeNumber = (name, length, isWhole) => ({ target }) => {
    const text = toPlainDigits(target.value).replace(/\D/g, '').slice(0, length)
    const isLonger = text !== parts[name] && text.length >= parts[name].length
    keys.current = text
    onType({ [name]: text })
    if (isLonger && isWhole(text)) move(target, 1)
  }

  /** The month by its number. A 1 waits: it may become 10, 11 or 12. */
  const typeMonth = (digit, select) => {
    const both = keys.current + digit
    const text = Number(both) <= 12 ? both : digit
    keys.current = text
    if (Number(text) === 0) return
    onType({ month: String(Number(text)) })
    if (Number(text) > 1 || text.length > 1) move(select, 1)
  }

  const press = (event) => {
    const { key, target, ctrlKey, metaKey, altKey } = event
    if (ctrlKey || metaKey || altKey || target.type === 'time') return
    const isMonth = target.type !== 'text'
    const isBack = key === 'Backspace'
    if (/^[/.,-]$/.test(key) || (key === ' ' && !isMonth)) {
      event.preventDefault()
      if (keys.current) move(target, 1) // not twice: the year has already gone on by itself when its / comes
    } else if (isMonth && /^[\d०-९]$/.test(key)) {
      event.preventDefault()
      typeMonth(toPlainDigits(key), target)
    } else if (isBack && !target.value) {
      event.preventDefault()
      move(target, -1)
    } else if (isMonth && (isBack || key === 'Delete')) {
      onType({ month: '' })
    }
  }

  const paste = (event) => {
    const date = readNepaliDate(event.clipboardData.getData('text'))
    if (!date) return
    event.preventDefault()
    onType(date)
  }

  return (
    <span ref={group} role="group" aria-labelledby={`${id}-label`} className={className} style={{ height: 'auto' }} onFocus={enter} onBlur={leave} onKeyDown={press} onPaste={paste}>
      <Box component="span" sx={style}>
        <Box component="span" sx={together}>
          <input {...common} ref={ref} id={id} autoFocus={autoFocus} type="text" inputMode="numeric" aria-label="Year" placeholder="Year" value={parts.year} onChange={typeNumber('year', 4, (text) => text.length === 4)} style={{ width: '4.2ch' }} />
          <select {...common} aria-label="Month" value={parts.month} onChange={({ target }) => onType({ month: target.value })} data-empty={!parts.month}>
            <option value="">Month</option>
            {BS_MONTHS.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
          </select>
          <input {...common} type="text" inputMode="numeric" aria-label="Day" placeholder="Day" value={parts.day} onChange={typeNumber('day', 2, (text) => hasTime && (text.length === 2 || Number(text) > 3))} style={{ width: '3ch' }} />
        </Box>
        {hasTime && <input {...common} type="time" aria-label="Time" value={parts.time} onChange={({ target }) => onType({ time: target.value })} />}
      </Box>
    </span>
  )
}

export default NepaliDateInput
