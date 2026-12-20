type Period = { checkIn: string; checkOut?: string | null }

const MINUTES_IN_DAY = 24 * 60

/**
 * Longest step that may cross midnight. A later time that reads earlier than the
 * previous one (22:00 → 06:00) is taken as the next day only within this limit,
 * so typos like 12:00 → 09:00 still fail validation.
 */
export const MAX_OVERNIGHT_MINUTES = 12 * 60

/** "HH:mm" to minutes since midnight. */
export const timeToMinutes = (value: string): number => {
  const [hours, minutes] = value.split(':').map(Number)
  return hours * 60 + minutes
}

const minuteOfDay = (date: Date): number => date.getHours() * 60 + date.getMinutes()

/**
 * Minutes from `from` to `to` (both minutes since midnight), crossing midnight
 * when `to` reads earlier but is at most MAX_OVERNIGHT_MINUTES ahead.
 * Negative means `to` is before `from`.
 */
export const forwardMinutes = (from: number, to: number): number => {
  const difference = to - from
  if (difference < 0 && difference + MINUTES_IN_DAY <= MAX_OVERNIGHT_MINUTES) {
    return difference + MINUTES_IN_DAY
  }
  return difference
}

/**
 * Minutes between two "HH:mm" times. An empty `end` means the period is still
 * open, so it counts up to `now`.
 */
export function calcDifferenceInMinutes(
  start: string | undefined,
  end: string | undefined | null,
  now: Date = new Date()
): number {
  if (!start) {
    return 0
  }

  const endMinutes = end ? timeToMinutes(end) : minuteOfDay(now)
  return forwardMinutes(timeToMinutes(start), endMinutes)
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

/** True when the last period has no check-out yet, i.e. the person is working now. */
export const isWorkingNow = (periods: Period[]): boolean => {
  const last = periods.at(-1)
  return Boolean(last?.checkIn) && !last?.checkOut
}

/** 45 → "45 min", 480 → "8h", 485 → "8h05". Uses the absolute value. */
export function formatDuration(totalMinutes: number): string {
  const minutes = Math.abs(totalMinutes)
  if (minutes < 60) return `${minutes} min`

  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours}h` : `${hours}h${String(rest).padStart(2, '0')}`
}
