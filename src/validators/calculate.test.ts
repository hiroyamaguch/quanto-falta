import { describe, expect, test } from 'bun:test'
import { calcValidator } from './calculate'

const validate = async (value: unknown) => {
  try {
    await calcValidator.validate(value, { abortEarly: false })
    return []
  } catch (error) {
    return (error as { inner: { path: string; message: string }[] }).inner.map(
      ({ path, message }) => ({ path, message })
    )
  }
}

describe('calcValidator', () => {
  test('accepts closed periods and an open last period', async () => {
    const errors = await validate({
      'work-day-time': 480,
      periods: [
        { checkIn: '09:00', checkOut: '12:00' },
        { checkIn: '13:00', checkOut: '' }
      ]
    })
    expect(errors).toEqual([])
  })

  test('accepts a night shift across midnight', async () => {
    const errors = await validate({
      'work-day-time': 480,
      periods: [
        { checkIn: '22:00', checkOut: '02:00' },
        { checkIn: '03:00', checkOut: '07:00' }
      ]
    })
    expect(errors).toEqual([])
  })

  test('requires a positive workday', async () => {
    const errors = await validate({
      'work-day-time': 0,
      periods: [{ checkIn: '09:00', checkOut: '' }]
    })
    expect(errors).toContainEqual({
      path: 'work-day-time',
      message: 'Workday duration must be greater than 0'
    })
  })

  test('requires check-out to be after check-in', async () => {
    const errors = await validate({
      'work-day-time': 480,
      periods: [{ checkIn: '12:00', checkOut: '09:00' }]
    })
    expect(errors).toContainEqual({
      path: 'periods[0].checkOut',
      message: 'Check-out must be after check-in'
    })
  })

  test('requires check-out on every period except the last', async () => {
    const errors = await validate({
      'work-day-time': 480,
      periods: [
        { checkIn: '09:00', checkOut: '' },
        { checkIn: '13:00', checkOut: '' }
      ]
    })
    expect(errors).toContainEqual({ path: 'periods.0.checkOut', message: 'Check-out is required' })
  })

  test('requires periods in chronological order', async () => {
    const errors = await validate({
      'work-day-time': 480,
      periods: [
        { checkIn: '09:00', checkOut: '12:00' },
        { checkIn: '11:00', checkOut: '' }
      ]
    })
    expect(errors).toContainEqual({
      path: 'periods.1.checkIn',
      message: 'Must be after previous check-out'
    })
  })
})
