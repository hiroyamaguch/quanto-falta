import type { ButtonHTMLAttributes, FC } from 'react'
import { twMerge } from 'tailwind-merge'

type ButtonVariant = 'primary' | 'secondary' | 'success'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
}

const baseClasses =
  'flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background'

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-brand-foreground hover:bg-brand-hover focus-visible:ring-brand',
  secondary:
    'bg-surface-raised text-muted border border-border hover:text-foreground hover:border-muted focus-visible:ring-muted',
  success: 'bg-success-muted text-success border border-success focus-visible:ring-success'
}

export const Button: FC<ButtonProps> = ({
  variant = 'secondary',
  type = 'button',
  className,
  ...rest
}) => (
  <button
    type={type}
    className={twMerge(baseClasses, variantClasses[variant], className)}
    {...rest}
  />
)
