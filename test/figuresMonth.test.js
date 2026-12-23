import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inOtherCalendar, monthOfDay, moveMonth, readMonth } from '../src/helper/figuresMonth.js'

const TODAY = '2026-12-23' // 8 Poush 2083

test('a month is read, and nothing else is one', () => {
  assert.deepEqual(readMonth('2083-09'), { year: 2083, month: 9 })
  for (const odd of [null, undefined, '', '2083-9', '2083-13', '2083-00', '2083-09-01', 'x']) assert.equal(readMonth(odd), null)
})

test('months follow each other over a new year', () => {
  assert.equal(moveMonth('2083-12', 1), '2084-01')
  assert.equal(moveMonth('2083-01', -1), '2082-12')
  assert.equal(moveMonth('2083-09', 0), '2083-09')
})

test('the month of a day, by either calendar', () => {
  assert.equal(monthOfDay(TODAY, 'BS'), '2083-09')
  assert.equal(monthOfDay('2026-12-15', 'BS'), '2083-08')
  assert.equal(monthOfDay(TODAY, 'AD'), '2026-12')
  assert.equal(monthOfDay('1900-01-01', 'BS'), null)
})

test('changing the calendar stays near the month, never in the future, and comes back', () => {
  assert.equal(inOtherCalendar('2083-09', 'BS', TODAY), '2026-12') // this month is this month
  assert.equal(inOtherCalendar('2026-12', 'AD', TODAY), '2083-09')
  assert.equal(inOtherCalendar('2083-08', 'BS', TODAY), '2026-12')
  for (let month = '2083-07'; month > '2070-01'; month = moveMonth(month, -1)) {
    assert.equal(inOtherCalendar(inOtherCalendar(month, 'BS', TODAY), 'AD', TODAY), month)
  }
  assert.equal(inOtherCalendar('1900-05', 'AD', TODAY), '2083-09') // no Nepali dates so far back
  for (const odd of ['1999-12', '2091-01', '2099-01']) assert.equal(inOtherCalendar(odd, 'BS', TODAY), '2026-12')
})
