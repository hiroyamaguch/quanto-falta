import { ElementType, FC, HTMLAttributes, InputHTMLAttributes, useId } from 'react'
import { FieldError } from 'react-hook-form'
import { twMerge } from 'tailwind-merge'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  className?: HTMLAttributes<HTMLDivElement>['className']
  error?: FieldError | undefined
  icon?: ElementType
}

export const Input: FC<InputProps> = ({
  label,
  hint,
  className,
  icon: Icon,
  error,
  id,
  ...rest
}) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className={twMerge('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-xs font-semibold uppercase tracking-widest text-muted"
        >
          {label}
        </label>
        {hint && <span className="text-xs text-muted tabular-nums">{hint}</span>}
      </div>

      <div className="input-wrapper flex items-center gap-2 px-3 h-10 rounded-lg">
        {Icon && <Icon size={14} className="text-muted shrink-0" aria-hidden="true" />}
        <input
          {...rest}
          id={inputId}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          suppressHydrationWarning
          className="flex-1 bg-transparent text-sm text-foreground outline-none focus:outline-none focus-visible:outline-none w-full min-w-0"
        />
      </div>

      {error && (
        <span id={errorId} role="alert" className="text-xs text-warning">
          {error.message}
        </span>
      )}
    </div>
  )
}
