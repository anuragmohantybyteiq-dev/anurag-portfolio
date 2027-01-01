import { useEffect, useState } from 'react'

export type AccentTheme = 'vermilion' | 'cobalt' | 'emerald' | 'amber'

export interface AccentThemeOption {
  id: AccentTheme
  label: string
  swatch: string
}

export const ACCENT_THEMES: AccentThemeOption[] = [
  { id: 'vermilion', label: 'Vermilion', swatch: '#FF6B2B' },
  { id: 'cobalt', label: 'Blueprint', swatch: '#2563EB' },
  { id: 'emerald', label: 'Emerald', swatch: '#059669' },
  { id: 'amber', label: 'Signal', swatch: '#D97706' },
]

function readInitialAccent(): AccentTheme {
  if (typeof window === 'undefined') return 'vermilion'
  const attr = document.documentElement.getAttribute('data-accent')
  if (attr === 'cobalt' || attr === 'emerald' || attr === 'amber' || attr === 'vermilion') {
    return attr
  }
  return 'vermilion'
}

export function useAccentTheme() {
  const [accent, setAccent] = useState<AccentTheme>(readInitialAccent)

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accent)
    try {
      localStorage.setItem('accent-theme', accent)
    } catch {
      // Storage unavailable in restricted contexts
    }
  }, [accent])

  return { accent, setAccent }
}
