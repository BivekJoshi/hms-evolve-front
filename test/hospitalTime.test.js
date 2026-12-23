import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { chooseCalendar } from '../src/helper/calendar.js'
import { describeTimeOff } from '../src/helper/doctor.js'
import {
  dayInMonth,
  formatColumnDay,
  formatDay,
  formatLongDay,
  formatMoment,
  formatMonth,
  formatPaperColumnDay,
  formatPaperDay,
  formatPaperMoment,
  formatPaperPeriod,
  formatPaperWeekday,
  formatPastDay,
  formatPastMoment,
  formatPeriod,
  formatShortDay,
  formatTime,
  formatWeekday,
  hospitalDay,
  monthOf,
  moveDay,
  ownMonthOf,
  sayThisMonth,
  toLocalInput,
} from '../src/utils/hospitalTime.js'

const DAY = '2026-12-23'
const MOMENT = '2026-12-23T03:45:00.000Z' // half past nine in Nepal
const NEPALI_DAY = '8 Poush 2083 BS'.replaceAll(' ', '\u00A0') // on paper it is not broken over two lines

afterEach(() => chooseCalendar('AD'))

test('dates are English until somebody chooses Nepali ones', () => {
  assert.equal(formatDay(DAY), 'Wed, 23 Dec 2026')
  assert.equal(formatPastDay(DAY), '23 Dec 2026')
  assert.equal(formatLongDay(DAY), 'Wednesday 23 December 2026')
  assert.equal(formatShortDay(DAY), '23 Dec')
  assert.equal(formatColumnDay(DAY), 'Wed 23 Dec')
  assert.equal(formatPastMoment(MOMENT), '23 Dec 2026, 9:30 AM')
  assert.equal(dayInMonth(DAY), 23)
})

test('Nepali dates have the same short style, with the weekday and the time', () => {
  chooseCalendar('BS')
  assert.equal(formatDay(DAY), 'Wed, 8 Poush 2083')
  assert.equal(formatPastDay(DAY), '8 Poush 2083')
  assert.equal(formatLongDay(DAY), 'Wednesday 8 Poush 2083')
  assert.equal(formatShortDay(DAY), '8 Poush')
  assert.equal(formatColumnDay(DAY), 'Wed 8 Poush')
  assert.equal(formatWeekday(DAY), 'Wed')
  assert.equal(formatPastMoment(MOMENT), '8 Poush 2083, 9:30 AM')
  assert.equal(formatTime(MOMENT), '9:30 AM')
  assert.equal(dayInMonth(DAY), 8)
  chooseCalendar('AD')
  assert.equal(formatDay(DAY), 'Wed, 23 Dec 2026')
})

test('a page can settle the calendar itself, whatever was chosen', () => {
  assert.equal(formatDay(DAY, 'BS'), 'Wed, 8 Poush 2083')
  chooseCalendar('BS')
  assert.equal(formatDay(DAY, 'AD'), 'Wed, 23 Dec 2026')
  assert.equal(formatLongDay(DAY, 'AD'), 'Wednesday 23 December 2026')
})

test('the Nepali day changes at midnight in Nepal', () => {
  chooseCalendar('BS')
  assert.equal(formatPastDay('2026-12-22T18:14:00Z'), '7 Poush 2083')
  assert.equal(formatPastDay('2026-12-22T18:15:00Z'), '8 Poush 2083')
})

test('days before and after the table stay English', () => {
  chooseCalendar('BS')
  assert.equal(formatPastDay('1930-05-01'), '1 May 1930')
  assert.equal(formatPastDay('2040-05-01'), '1 May 2040')
  assert.equal(formatPeriod('1943-04-01', '1943-05-01'), '1 Apr to 1 May 1943') // not one half in each
  assert.equal(formatPaperDay('1930-05-01'), '1 May 1930')
  assert.equal(formatPaperMoment('1930-05-01T06:00:00Z'), '1 May 1930, 11:30 AM')
})

test('a period says the year once, or twice when it goes over the new year of its calendar', () => {
  assert.equal(formatPeriod('2026-12-20', '2027-01-20'), '20 Dec 2026 to 20 Jan 2027')
  assert.equal(formatPeriod('2027-04-01', '2027-04-20'), '1 Apr to 20 Apr 2027')
  chooseCalendar('BS')
  assert.equal(formatPeriod('2026-12-20', '2027-01-20'), '5 Poush to 6 Magh 2083')
  assert.equal(formatPeriod('2027-04-01', '2027-04-20'), '18 Chaitra 2083 to 7 Baishakh 2084')
  assert.equal(formatPeriod('2026-12-20T00:00:00.000Z', '2027-01-20T00:00:00.000Z'), '5 Poush to 6 Magh 2083')
})

test('a moment leaves out the year only within the same year of its calendar', () => {
  const now = new Date().toISOString()
  const weeksAgo = `${moveDay(hospitalDay(), -21)}T03:45:00.000Z`
  for (const calendar of ['AD', 'BS']) {
    assert.equal(formatMoment(now, calendar), formatTime(now))
    const isSameYear = formatPastDay(weeksAgo, calendar).slice(-4) === formatPastDay(now, calendar).slice(-4)
    assert.equal(formatMoment(weeksAgo, calendar), `${isSameYear ? formatShortDay(weeksAgo, calendar) : formatDay(weeksAgo, calendar)}, 9:30 AM`)
    assert.equal(formatMoment('2020-01-05T03:45:00Z', calendar), `${formatDay('2020-01-05', calendar)}, 9:30 AM`)
  }
})

test('an English month stays one, and "this month" is the month of the calendar chosen', () => {
  chooseCalendar('BS')
  assert.equal(formatMonth('2026-12'), 'December 2026')
  assert.deepEqual(monthOf(DAY), { from: '2026-12-01', to: '2026-12-31' })
  assert.deepEqual(ownMonthOf(DAY), { from: '2026-12-16', to: '2027-01-14' }) // Poush 2083
  assert.deepEqual(ownMonthOf(DAY, 1), { from: '2026-11-17', to: '2026-12-15' }) // Mangsir
  assert.deepEqual(ownMonthOf(DAY, 9), { from: '2026-03-15', to: '2026-04-13' }) // Chaitra of the year before
  chooseCalendar('AD')
  assert.deepEqual(ownMonthOf(DAY, 1), { from: '2026-11-01', to: '2026-11-30' })
})

test('figures of an English month are not called "this month" beside Nepali dates', () => {
  assert.equal(sayThisMonth(DAY), 'this month')
  chooseCalendar('BS')
  assert.equal(sayThisMonth(DAY), 'in December')
  assert.equal(sayThisMonth('2026-12-31T18:15:00Z'), 'in January') // already January in Nepal
})

test('time off is one day or several by the days themselves, in either calendar', () => {
  const [monday, tuesday, thursday] = ['2026-12-20T18:15:00Z', '2026-12-21T18:15:00Z', '2026-12-23T18:15:00Z'] // midnights in Nepal
  assert.equal(describeTimeOff({ startsAt: monday, endsAt: tuesday }), 'Mon, 21 Dec 2026')
  assert.equal(describeTimeOff({ startsAt: monday, endsAt: thursday }), 'Mon, 21 Dec 2026 – Wed, 23 Dec 2026')
  assert.equal(describeTimeOff({ startsAt: '2026-12-23T03:45:00Z', endsAt: '2026-12-23T06:15:00Z' }), 'Wed, 23 Dec 2026, 9:30 AM – 12:00 PM')
  chooseCalendar('BS')
  assert.equal(describeTimeOff({ startsAt: monday, endsAt: tuesday }), 'Mon, 6 Poush 2083')
  assert.equal(describeTimeOff({ startsAt: monday, endsAt: thursday }), 'Mon, 6 Poush 2083 – Wed, 8 Poush 2083')
  assert.equal(describeTimeOff({ startsAt: MOMENT, endsAt: '2026-12-24T06:15:00Z' }), 'Wed, 8 Poush 2083, 9:30 AM – Thu, 9 Poush 2083, 12:00 PM')
})

test('paper has both dates, the English one first, whatever is chosen', () => {
  for (const calendar of ['AD', 'BS']) {
    chooseCalendar(calendar)
    assert.equal(formatPaperDay(DAY), `23 Dec 2026 (${NEPALI_DAY})`)
    assert.equal(formatPaperWeekday(DAY), `Wed, 23 Dec 2026 (${NEPALI_DAY})`)
    assert.equal(formatPaperMoment(MOMENT), `23 Dec 2026, 9:30 AM (${NEPALI_DAY})`)
    assert.equal(formatPaperColumnDay(DAY), 'Wed 23 Dec (8 Poush)')
    assert.equal(formatPaperPeriod('2026-11-01', '2026-11-30'), '1 Nov to 30 Nov 2026 (15 Kartik to 14 Mangsir 2083 BS)')
  }
})

test('what goes to the API stays English', () => {
  chooseCalendar('BS')
  assert.equal(hospitalDay(MOMENT), DAY)
  assert.equal(toLocalInput(MOMENT), '2026-12-23T09:30')
})
