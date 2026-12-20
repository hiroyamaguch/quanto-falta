import { describe, expect, test } from 'bun:test'
import {
  calcDifferenceInMinutes,
  calcMinutesLeft,
  formatDuration,
  forwardMinutes,
  isWorkingNow,
  timeToMinutes
} from './parseHours'

const now = new Date(2026, 11, 20, 15, 30)

describe('calcDifferenceInMinutes', () => {
  test('counts minutes between check-in and check-out', () => {
    expect(calcDifferenceInMinutes('09:00', '12:15', now)).toBe(195)
  })

  test('counts an open period up to now', () => {
    expect(calcDifferenceInMinutes('13:00', '', now)).toBe(150)
    expect(calcDifferenceInMinutes('13:00', null, now)).toBe(150)
  })

  test('crosses midnight for a night shift', () => {
    expect(calcDifferenceInMinutes('22:00', '06:00', now)).toBe(480)
  })

  test('counts an open period started before midnight', () => {
    const afterMidnight = new Date(2026, 11, 21, 1, 0)
    expect(calcDifferenceInMinutes('22:00', '', afterMidnight)).toBe(180)
  })

  test('returns 0 without a check-in', () => {
    expect(calcDifferenceInMinutes('', '', now)).toBe(0)
    expect(calcDifferenceInMinutes(undefined, '12:00', now)).toBe(0)
  })
})

describe('calcMinutesLeft', () => {
  test('subtracts every period from the workday', () => {
    const periods = [
      { checkIn: '09:00', checkOut: '12:00' },
      { checkIn: '13:00', checkOut: '15:00' }
    ]
    expect(calcMinutesLeft(periods, 480, now)).toBe(180)
  })

  test('uses the workday it is given', () => {
    const periods = [{ checkIn: '09:00', checkOut: '12:00' }]
    expect(calcMinutesLeft(periods, 540, now)).toBe(360)
  })

  test('counts the open last period up to now', () => {
    const periods = [
      { checkIn: '09:00', checkOut: '12:00' },
      { checkIn: '13:00', checkOut: '' }
    ]
    expect(calcMinutesLeft(periods, 480, now)).toBe(150)
  })

  test('goes negative on overtime', () => {
    const periods = [{ checkIn: '08:00', checkOut: '17:00' }]
    expect(calcMinutesLeft(periods, 480, now)).toBe(-60)
  })
})

describe('forwardMinutes', () => {
  test('crosses midnight only within the overnight limit', () => {
    expect(forwardMinutes(timeToMinutes('23:00'), timeToMinutes('01:00'))).toBe(120)
    expect(forwardMinutes(timeToMinutes('19:00'), timeToMinutes('07:00'))).toBe(720)
    expect(forwardMinutes(timeToMinutes('12:00'), timeToMinutes('09:00'))).toBe(-180)
  })
})

describe('isWorkingNow', () => {
  test('is true only when the last period has no check-out', () => {
    expect(isWorkingNow([{ checkIn: '09:00', checkOut: '' }])).toBe(true)
    expect(isWorkingNow([{ checkIn: '09:00', checkOut: '12:00' }])).toBe(false)
    expect(isWorkingNow([{ checkIn: '', checkOut: '' }])).toBe(false)
  })
})

describe('formatDuration', () => {
  test('formats minutes as hours', () => {
    expect(formatDuration(45)).toBe('45 min')
    expect(formatDuration(480)).toBe('8h')
    expect(formatDuration(485)).toBe('8h05')
    expect(formatDuration(-70)).toBe('1h10')
  })
})
