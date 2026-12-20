import { differenceInMinutes, parse } from 'date-fns'

type Period = { checkIn: string; checkOut?: string | null }

const parseTime = (value: string, referenceDate: Date): Date => parse(value, 'HH:mm', referenceDate)

/**
 * Minutes between two "HH:mm" times on the same day. An empty `end` means the
 * period is still open, so it counts up to `now`.
 */
export function calcDifferenceInMinutes(
  start: string | undefined,
  end: string | undefined | null,
  now: Date = new Date()
): number {
  if (!start) {
    return 0
  }

  const endDate = end ? parseTime(end, now) : now
  return differenceInMinutes(endDate, parseTime(start, now))
}

/** Workday minutes still left after the given periods. Negative means overtime. */
export function calcMinutesLeft(
  periods: Period[],
  workDayTime: number,
  now: Date = new Date()
): number {
  const minutesWorked = periods.reduce(
    (total, period) => total + calcDifferenceInMinutes(period.checkIn, period.checkOut, now),
    0
  )
  return workDayTime - minutesWorked
}
