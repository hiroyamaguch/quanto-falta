import { describe, expect, test } from 'bun:test'
import { calcDifferenceInMinutes, calcMinutesLeft } from './parseHours'

const now = new Date(2026, 11, 20, 15, 30)

describe('calcDifferenceInMinutes', () => {
  test('counts minutes between check-in and check-out', () => {
    expect(calcDifferenceInMinutes('09:00', '12:15', now)).toBe(195)
  })

  test('counts an open period up to now', () => {
    expect(calcDifferenceInMinutes('13:00', '', now)).toBe(150)
    expect(calcDifferenceInMinutes('13:00', null, now)).toBe(150)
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
