'use client'

import { yupResolver } from '@hookform/resolvers/yup'
import { add, format } from 'date-fns'
import { type ChangeEvent, type FC, useCallback, useEffect, useMemo, useState } from 'react'
import { type SubmitHandler, useFieldArray, useForm } from 'react-hook-form'
import {
  LuAlarmClockCheck,
  LuCheck,
  LuClipboardCopy,
  LuClock,
  LuPlus,
  LuRotateCcw,
  LuTrash2,
  LuZap
} from 'react-icons/lu'
import { calcMinutesLeft, formatDuration, isWorkingNow } from '@/utils/parseHours'
import { type CalcInputsTypes, calcValidator } from '@/validators/calculate'
import { Button } from './Button'
import { Input } from './Input'

const VALUES_LS_KEY = 'form-values-v2'
const VALUES_WDT_KEY = 'workday-time'
const REALTIME_KEY = 'realtime-mode'

const DEFAULT_WORK_DAY_TIME = 480
const APP_TITLE = 'Work Timer'
const MINUTE_MS = 60_000

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const DEFAULT_PERIODS = [{ checkIn: '', checkOut: '' }]

type Periods = CalcInputsTypes['periods']

const readStoredWorkDayTime = (): number => {
  const stored = Number(localStorage.getItem(VALUES_WDT_KEY))
  return Number.isFinite(stored) && stored > 0 ? stored : DEFAULT_WORK_DAY_TIME
}

const readStoredPeriods = (): Periods | null => {
  const stored = localStorage.getItem(VALUES_LS_KEY)
  if (!stored) return null

  try {
    const parsed = JSON.parse(stored) as Partial<CalcInputsTypes>
    if (Array.isArray(parsed.periods) && parsed.periods.length > 0) return parsed.periods
  } catch {
    // Corrupted value: fall through and drop it.
  }

  localStorage.removeItem(VALUES_LS_KEY)
  return null
}

export const MainForm: FC = () => {
  const [minutesLeft, setMinutesLeft] = useState<number>(DEFAULT_WORK_DAY_TIME)
  const [workDayTime, setWorkDayTime] = useState<number>(DEFAULT_WORK_DAY_TIME)
  const [now, setNow] = useState<Date | null>(null)
  const [realtimeMode, setRealtimeMode] = useState<boolean>(false)
  const [lastCalculatedAt, setLastCalculatedAt] = useState<Date | null>(null)
  const [submittedPeriods, setSubmittedPeriods] = useState<Periods>(DEFAULT_PERIODS)
  const [copied, setCopied] = useState<boolean>(false)

  const {
    handleSubmit,
    reset,
    setValue,
    getValues,
    register,
    control,
    formState: { errors }
  } = useForm<CalcInputsTypes>({
    mode: 'all',
    resolver: yupResolver(calcValidator),
    defaultValues: {
      'work-day-time': DEFAULT_WORK_DAY_TIME,
      periods: DEFAULT_PERIODS
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'periods'
  })

  const percentage = useMemo(() => {
    const percentageLeft = (minutesLeft / workDayTime) * 100
    return Math.min(100, Math.max(0, 100 - Math.round(percentageLeft)))
  }, [minutesLeft, workDayTime])

  const isOvertime = minutesLeft < 0
  const isDone = minutesLeft <= 0

  // Takes the workday explicitly: on mount the `workDayTime` state is not updated yet.
  const applyCalculation = useCallback((periods: Periods, wdt: number) => {
    setMinutesLeft(calcMinutesLeft(periods, wdt))
    setSubmittedPeriods(periods)
    setLastCalculatedAt(new Date())
    setNow(new Date())
  }, [])

  const handleReset = useCallback(() => {
    setMinutesLeft(workDayTime)
    setSubmittedPeriods(DEFAULT_PERIODS)
    setLastCalculatedAt(null)
    setNow(new Date())
    localStorage.removeItem(VALUES_LS_KEY)
    reset({
      'work-day-time': workDayTime,
      periods: DEFAULT_PERIODS
    })
  }, [reset, workDayTime])

  const handleChangeWorkDayTime = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target
    localStorage.setItem(VALUES_WDT_KEY, value)
    setWorkDayTime(Number(value))
  }, [])

  const requestNotificationPermission = useCallback(async () => {
    if (!('Notification' in window)) return
    if (Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }, [])

  const fireWorkDoneNotification = useCallback(() => {
    if (!('Notification' in window)) return
    if (Notification.permission !== 'granted') return
    new Notification(APP_TITLE, {
      body: 'Work goal reached! Good work!',
      icon: '/android-chrome-192x192.png'
    })
  }, [])

  const onSubmit: SubmitHandler<CalcInputsTypes> = (data) => {
    applyCalculation(data.periods, data['work-day-time'])
    localStorage.setItem(VALUES_LS_KEY, JSON.stringify(data))
    requestNotificationPermission()
  }

  const toggleRealtimeMode = useCallback(() => {
    setRealtimeMode((prev) => {
      const newValue = !prev
      localStorage.setItem(REALTIME_KEY, String(newValue))
      return newValue
    })
  }, [])

  // Copy the filled check-in/check-out times as tab-separated values so they
  // paste into adjacent Excel columns on a single row (e.g. "09:00\t12:00\t13:00\t18:00").
  const handleCopyForExcel = useCallback(async () => {
    const times = (getValues('periods') ?? [])
      .flatMap((period) => [period.checkIn, period.checkOut])
      .filter((time): time is string => Boolean(time))

    if (times.length === 0) return

    try {
      await navigator.clipboard.writeText(times.join('\t'))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API unavailable (e.g. non-secure context) — silently ignore.
    }
  }, [getValues])

  // Restore the saved workday and periods on mount.
  useEffect(() => {
    const storedWorkDayTime = readStoredWorkDayTime()
    setWorkDayTime(storedWorkDayTime)
    setValue('work-day-time', storedWorkDayTime)

    // Real-time is on unless the person turned it off.
    setRealtimeMode(localStorage.getItem(REALTIME_KEY) !== 'false')

    const storedPeriods = readStoredPeriods()
    if (storedPeriods) {
      setValue('periods', storedPeriods)
      applyCalculation(storedPeriods, storedWorkDayTime)
    } else {
      setMinutesLeft(storedWorkDayTime)
      setNow(new Date())
    }
  }, [setValue, applyCalculation])

  // Notify when the workday ends. Scheduled for the exact minute, so it fires even
  // with real-time mode off. Only while the last period is open (still working).
  useEffect(() => {
    if (!lastCalculatedAt || !isWorkingNow(submittedPeriods)) return

    const remaining = calcMinutesLeft(submittedPeriods, workDayTime)
    if (remaining <= 0) return

    const current = new Date()
    const msIntoMinute = current.getSeconds() * 1000 + current.getMilliseconds()
    const timeout = setTimeout(
      () => {
        setMinutesLeft(calcMinutesLeft(submittedPeriods, workDayTime))
        setNow(new Date())
        fireWorkDoneNotification()
      },
      remaining * MINUTE_MS - msIntoMinute
    )

    return () => clearTimeout(timeout)
  }, [lastCalculatedAt, submittedPeriods, workDayTime, fireWorkDoneNotification])

  // Real-time mode: update minutes left at the start of every minute.
  useEffect(() => {
    if (!realtimeMode || !lastCalculatedAt) return

    const updateMinutes = () => {
      setMinutesLeft(calcMinutesLeft(submittedPeriods, workDayTime))
      setNow(new Date())
    }

    updateMinutes()
    let interval: ReturnType<typeof setInterval> | undefined
    const timeout = setTimeout(
      () => {
        updateMinutes()
        interval = setInterval(updateMinutes, MINUTE_MS)
      },
      MINUTE_MS - (Date.now() % MINUTE_MS)
    )

    return () => {
      clearTimeout(timeout)
      clearInterval(interval)
    }
  }, [realtimeMode, lastCalculatedAt, submittedPeriods, workDayTime])

  // Show the time left in the browser tab.
  useEffect(() => {
    if (!lastCalculatedAt) {
      document.title = APP_TITLE
    } else if (minutesLeft <= 0) {
      document.title = `Done · ${APP_TITLE}`
    } else {
      document.title = `${formatDuration(minutesLeft)} left · ${APP_TITLE}`
    }
  }, [minutesLeft, lastCalculatedAt])

  useEffect(
    () => () => {
      document.title = APP_TITLE
    },
    []
  )

  const strokeDashoffset = CIRCUMFERENCE - (percentage / 100) * CIRCUMFERENCE
  const ringColor = isDone ? 'var(--color-success)' : 'var(--color-brand)'

  const estimatedEnd = !isDone && now ? format(add(now, { minutes: minutesLeft }), 'HH:mm') : null

  return (
    <div
      className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto px-4 py-6"
      suppressHydrationWarning
    >
      {/* Stats card */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        aria-label={
          isDone
            ? isOvertime
              ? `Work done. ${formatDuration(minutesLeft)} of overtime.`
              : 'Work done. Good work!'
            : `${percentage}% done. ${formatDuration(minutesLeft)} left of ${formatDuration(workDayTime)} goal.${estimatedEnd ? ` Estimated end: ${estimatedEnd}.` : ''}`
        }
        className="w-full rounded-xl p-6 flex flex-col sm:flex-row items-center gap-6 bg-surface border border-border"
      >
        {/* Circular progress */}
        <div className="relative shrink-0 flex items-center justify-center" aria-hidden="true">
          <svg width="128" height="128" viewBox="0 0 128 128" aria-hidden="true" focusable="false">
            <circle
              cx="64"
              cy="64"
              r={RADIUS}
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="8"
            />
            <circle
              cx="64"
              cy="64"
              r={RADIUS}
              fill="none"
              stroke={ringColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 64 64)"
              style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.3s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`text-3xl font-bold tabular-nums leading-none ${isDone ? 'text-success' : 'text-foreground'}`}
            >
              {percentage}%
            </span>
          </div>
        </div>

        {/* Stats text */}
        <div className="flex-1 flex flex-col gap-4 w-full">
          {isDone ? (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-widest text-success">
                Work Done
              </span>
              <span className="text-4xl font-bold text-success">Good work! 🎉</span>
              {isOvertime && (
                <span className="text-sm text-muted">
                  +{formatDuration(minutesLeft)} of overtime
                </span>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                Time Left
              </span>
              <span className="text-4xl font-bold tabular-nums text-foreground">
                {formatDuration(minutesLeft)}
              </span>
              <span className="text-sm text-muted">of {formatDuration(workDayTime)} goal</span>
            </div>
          )}

          {estimatedEnd && (
            <div className="flex items-center gap-2 rounded-lg px-3 py-2 w-fit bg-brand-muted border border-[rgba(59,130,246,0.2)]">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-text">
                Est. end
              </span>
              <span className="text-lg font-bold tabular-nums text-brand-text">{estimatedEnd}</span>
            </div>
          )}
        </div>
      </div>

      {/* Form card */}
      <div className="w-full rounded-xl p-6 bg-surface border border-border">
        <form
          id="calc-hours"
          onSubmit={handleSubmit(onSubmit)}
          suppressHydrationWarning
          className="flex flex-col gap-5"
        >
          {/* Workday time - full width */}
          <Input
            label="Workday duration (min)"
            hint={workDayTime > 0 ? `= ${formatDuration(workDayTime)}` : undefined}
            type="number"
            placeholder="480"
            required
            icon={LuAlarmClockCheck}
            value={workDayTime}
            error={errors?.['work-day-time']}
            {...register('work-day-time', { onChange: handleChangeWorkDayTime })}
          />

          {/* Dynamic periods */}
          <div className="flex flex-col gap-3">
            {fields.map((field, index) => {
              const periodErrors = errors?.periods?.[index]
              const isFirst = index === 0
              const checkInLabel = isFirst ? 'Check-in' : `Check-in ${index + 1}`
              const checkOutLabel = isFirst ? 'Check-out' : `Check-out ${index + 1}`

              return (
                <div key={field.id} className="flex items-end gap-2">
                  <div className="grid grid-cols-2 gap-3 flex-1">
                    <Input
                      label={checkInLabel}
                      type="time"
                      error={periodErrors?.checkIn}
                      {...register(`periods.${index}.checkIn`)}
                    />
                    <Input
                      label={checkOutLabel}
                      type="time"
                      error={periodErrors?.checkOut}
                      {...register(`periods.${index}.checkOut`)}
                    />
                  </div>

                  {/* Remove button — only shown when there's more than one period */}
                  {fields.length > 1 && (
                    <Button
                      onClick={() => remove(index)}
                      aria-label={`Remove period ${index + 1}`}
                      className="h-10 w-10 shrink-0 px-0 py-0 mb-0.5 hover:text-warning hover:border-warning focus-visible:ring-warning"
                    >
                      <LuTrash2 size={14} aria-hidden="true" />
                    </Button>
                  )}
                </div>
              )
            })}
          </div>

          {/* Add period button */}
          <Button
            onClick={() => append({ checkIn: '', checkOut: '' })}
            className="px-4 w-fit hover:text-brand-text hover:border-brand focus-visible:ring-brand"
          >
            <LuPlus size={14} aria-hidden="true" />
            Add period
          </Button>
        </form>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-5">
          <Button type="submit" form="calc-hours" variant="primary" suppressHydrationWarning>
            <LuZap size={14} aria-hidden="true" />
            Calculate
          </Button>

          <Button onClick={handleReset}>
            <LuRotateCcw size={14} aria-hidden="true" />
            Reset
          </Button>

          <Button
            onClick={handleCopyForExcel}
            variant={copied ? 'success' : 'secondary'}
            title="Copy the filled times (tab-separated) to paste into Excel columns"
          >
            {copied ? (
              <LuCheck size={14} aria-hidden="true" />
            ) : (
              <LuClipboardCopy size={14} aria-hidden="true" />
            )}
            {copied ? 'Copied!' : 'Copy for Excel'}
          </Button>

          <Button
            onClick={toggleRealtimeMode}
            variant={realtimeMode ? 'success' : 'secondary'}
            className="sm:ml-auto"
            aria-pressed={realtimeMode}
            title={realtimeMode ? 'Disable real-time updates' : 'Enable real-time updates'}
          >
            <LuClock size={14} aria-hidden="true" />
            {realtimeMode ? 'Real-time ON' : 'Real-time'}
          </Button>
        </div>
      </div>
    </div>
  )
}
