// useTheme — reads the theme from settings (db) and applies the `dark` class
// to <html>. Persisted via settings so it survives reloads and exports.

import { useEffect } from 'react'
import { useData } from '../context/DataContext'

export function useTheme() {
  const { settings, updateSettings } = useData()
  const theme = settings.theme || 'light'

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
  }, [theme])

  const toggleTheme = () => updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' })

  return { theme, toggleTheme, setTheme: (t) => updateSettings({ theme: t }) }
}
