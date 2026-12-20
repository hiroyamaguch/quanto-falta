'use client'

import { useTheme } from 'next-themes'
import { type FC, useEffect, useState } from 'react'
import { LuMoon, LuSun } from 'react-icons/lu'

export const ToggleThemeModeButton: FC = () => {
  // `theme` can be "system"; `resolvedTheme` is always the theme actually shown.
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isLight = mounted && resolvedTheme === 'light'

  return (
    <label htmlFor="theme-toggle" className="flex cursor-pointer items-center gap-2">
      <LuMoon size={20} aria-hidden="true" className="hidden md:block" />
      <input
        id="theme-toggle"
        type="checkbox"
        value="synthwave"
        checked={isLight}
        className="theme-controller toggle"
        onChange={() => setTheme(isLight ? 'dark' : 'light')}
        aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
        suppressHydrationWarning
      />
      <LuSun size={20} aria-hidden="true" className="hidden md:block" />
    </label>
  )
}
