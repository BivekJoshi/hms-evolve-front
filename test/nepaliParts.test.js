import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fromParts, isOutside, readNepaliDate, toParts } from '../src/helper/nepaliParts.js'

const typed = (year, month, day, time = '') => ({ year, month, day, time })
const valueOf = (parts, limits = {}) => fromParts(parts, limits).value

test('a value goes into the parts and back', () => {
  assert.deepEqual(toParts('2026-12-23'), typed('2083', '9', '8'))
  assert.deepEqual(toParts('2026-12-23T09:30'), typed('2083', '9', '8', '09:30'))
  assert.deepEqual(toParts(''), typed('', '', ''))
  assert.deepEqual(toParts(undefined), typed('', '', ''))
  assert.equal(valueOf(typed('2083', '9', '8')), '2026-12-23')
  assert.equal(valueOf(typed('2083', '9', '08')), '2026-12-23')
  assert.equal(valueOf(typed('2083', '9', '8', '09:30'), { hasTime: true }), '2026-12-23T09:30')
})

test('half a date is no date', () => {
  for (const parts of [typed('2', '9', '8'), typed('208', '9', '8'), typed('', '9', '8'), typed('2083', '', '8'), typed('2083', '9', ''), typed('2083', '9', '0'), typed('2083', '', '')]) {
    const { value, isHalf } = fromParts(parts, {})
    assert.deepEqual([value, isHalf], ['', true], JSON.stringify(parts))
  }
  assert.equal(fromParts(typed('2083', '9', '8'), { hasTime: true }).isHalf, true)
  assert.equal(fromParts(typed('2083', '9', '8'), { hasTime: true }).value, '')
  assert.deepEqual(fromParts(typed('', '', ''), {}), { value: '' }) // nothing is no mistake
})

test('a day the month does not have, or a year without a table, is refused with the reason', () => {
  assert.deepEqual(fromParts(typed('2083', '9', '31'), {}), { value: '', problem: 'Poush 2083 has only 30 days' })
  assert.equal(valueOf(typed('2083', '3', '32')), '2026-07-16') // Ashadh 2083 does have 32
  assert.equal(fromParts(typed('1993', '12', '1'), {}).problem, 'Enter a Nepali year from 2000 to 2090')
  assert.equal(fromParts(typed('2091', '1', ''), {}).problem, 'Enter a Nepali year from 2000 to 2090')
})

test('the limits are in, and the days beyond them are not sent', () => {
  const limits = { min: '2026-12-23', max: '2026-12-25' }
  assert.deepEqual(fromParts(typed('2083', '9', '7'), limits), { value: '', day: '2026-12-22', problem: 'Not before 8 Poush 2083' })
  assert.equal(valueOf(typed('2083', '9', '8'), limits), '2026-12-23')
  assert.equal(valueOf(typed('2083', '9', '10'), limits), '2026-12-25')
  assert.equal(fromParts(typed('2083', '9', '11'), limits).problem, 'Not after 10 Poush 2083')
  assert.equal(valueOf(typed('2083', '9', '10', '23:59'), { ...limits, hasTime: true }), '2026-12-25T23:59')
})

test('days outside the table are known', () => {
  assert.equal(isOutside('1943-04-13'), true)
  assert.equal(isOutside('1943-04-14'), false)
  assert.equal(isOutside('2034-04-14T09:00'), true)
  assert.equal(isOutside('2034-04-13T09:00'), false)
  assert.equal(isOutside(''), false)
})

test('a copied Nepali date is read, whatever digits it has', () => {
  const date = { year: '2083', month: '9', day: '8' }
  for (const text of ['2083-09-08', '2083/9/8', ' 2083.09.08 ', '२०८३-०९-०८', '२०८३/९/८', '8 Poush 2083', 'Wed, 8 Poush 2083', 'Wednesday 8 Poush 2083', '8 poush 2083 BS', '८ पुष २०८३']) {
    assert.deepEqual(readNepaliDate(text), date, text)
  }
  for (const text of ['', '2083', '2083-13-01', '2083-00-01', '08-09-2083', '8 December 2026', 'ram 2083-09-08', '2083-009-08', '8 Poush']) assert.equal(readNepaliDate(text), null, text)
})
