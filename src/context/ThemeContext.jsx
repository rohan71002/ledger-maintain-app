import React, { createContext, useContext, useState, useEffect } from 'react'

export const THEMES = {
  dark_gold: {
    label: 'Dark Gold',
    icon: '🌑',
    vars: {
      '--bg': '#0d0f14',
      '--bg2': '#13161e',
      '--bg3': '#1a1e2a',
      '--surface': '#1f2535',
      '--surface2': '#262d40',
      '--border': '#2e3650',
      '--border2': '#3d4a6b',
      '--gold': '#c9a84c',
      '--gold2': '#e8c46a',
      '--gold-dim': 'rgba(201,168,76,0.15)',
      '--gold-glow': 'rgba(201,168,76,0.3)',
      '--text': '#e8eaf2',
      '--text2': '#9aa0b8',
      '--text3': '#606880',
      '--green': '#4ade80',
      '--green-dim': 'rgba(74,222,128,0.12)',
      '--red': '#f87171',
      '--red-dim': 'rgba(248,113,113,0.12)',
      '--blue': '#60a5fa',
      '--blue-dim': 'rgba(96,165,250,0.12)',
    }
  },
  light: {
    label: 'Light',
    icon: '☀️',
    vars: {
      '--bg': '#f5f5f0',
      '--bg2': '#ffffff',
      '--bg3': '#efefea',
      '--surface': '#f0efe9',
      '--surface2': '#e8e7e0',
      '--border': '#d8d6cc',
      '--border2': '#b8b6a8',
      '--gold': '#a07828',
      '--gold2': '#b8902e',
      '--gold-dim': 'rgba(160,120,40,0.12)',
      '--gold-glow': 'rgba(160,120,40,0.25)',
      '--text': '#1a1a14',
      '--text2': '#4a4840',
      '--text3': '#888070',
      '--green': '#16a34a',
      '--green-dim': 'rgba(22,163,74,0.10)',
      '--red': '#dc2626',
      '--red-dim': 'rgba(220,38,38,0.10)',
      '--blue': '#2563eb',
      '--blue-dim': 'rgba(37,99,235,0.10)',
    }
  },
  ocean: {
    label: 'Ocean',
    icon: '🌊',
    vars: {
      '--bg': '#060d1a',
      '--bg2': '#0a1628',
      '--bg3': '#0f1f38',
      '--surface': '#132440',
      '--surface2': '#1a2e50',
      '--border': '#1e3660',
      '--border2': '#2a4878',
      '--gold': '#38bdf8',
      '--gold2': '#7dd3fc',
      '--gold-dim': 'rgba(56,189,248,0.15)',
      '--gold-glow': 'rgba(56,189,248,0.3)',
      '--text': '#e0f0ff',
      '--text2': '#90b8d8',
      '--text3': '#4a6888',
      '--green': '#34d399',
      '--green-dim': 'rgba(52,211,153,0.12)',
      '--red': '#fb7185',
      '--red-dim': 'rgba(251,113,133,0.12)',
      '--blue': '#818cf8',
      '--blue-dim': 'rgba(129,140,248,0.12)',
    }
  },
  forest: {
    label: 'Forest',
    icon: '🌿',
    vars: {
      '--bg': '#080f08',
      '--bg2': '#0e1a0e',
      '--bg3': '#142414',
      '--surface': '#1a2e1a',
      '--surface2': '#203820',
      '--border': '#2a4428',
      '--border2': '#3a5838',
      '--gold': '#86efac',
      '--gold2': '#bbf7d0',
      '--gold-dim': 'rgba(134,239,172,0.15)',
      '--gold-glow': 'rgba(134,239,172,0.3)',
      '--text': '#e8f5e8',
      '--text2': '#90b890',
      '--text3': '#507050',
      '--green': '#4ade80',
      '--green-dim': 'rgba(74,222,128,0.12)',
      '--red': '#fca5a5',
      '--red-dim': 'rgba(252,165,165,0.12)',
      '--blue': '#93c5fd',
      '--blue-dim': 'rgba(147,197,253,0.12)',
    }
  },
}

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [themeKey, setThemeKey] = useState(() => localStorage.getItem('ledgerpro_theme') || 'dark_gold')

  useEffect(() => {
    const theme = THEMES[themeKey] || THEMES.dark_gold
    const root = document.documentElement
    Object.entries(theme.vars).forEach(([k, v]) => root.style.setProperty(k, v))
    localStorage.setItem('ledgerpro_theme', themeKey)
  }, [themeKey])

  return (
    <ThemeContext.Provider value={{ themeKey, setThemeKey, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
