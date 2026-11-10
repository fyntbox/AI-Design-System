'use client'

import * as React from 'react'
import {
  ThemeProvider as UiThemeProvider,
  useTheme as useUiTheme,
  type ThemePreference,
  type ResolvedTheme,
  type ThemeProviderProps,
} from '@ds-os/ui'

export function ThemeProvider(props: ThemeProviderProps) {
  return <UiThemeProvider {...props} />
}

export function useTheme() {
  return useUiTheme()
}

export type { ThemePreference, ResolvedTheme }
