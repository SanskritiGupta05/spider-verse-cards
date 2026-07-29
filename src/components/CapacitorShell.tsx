'use client'

import { useEffect } from 'react'

/** Native shell polish when running inside the iOS Capacitor app. */
export function CapacitorShell() {
  useEffect(() => {
    let cancelled = false

    ;(async () => {
      try {
        const { Capacitor } = await import('@capacitor/core')
        if (!Capacitor.isNativePlatform() || cancelled) return

        const { StatusBar, Style } = await import('@capacitor/status-bar')
        await StatusBar.setStyle({ style: Style.Dark })
        await StatusBar.setBackgroundColor({ color: '#060101' }).catch(() => {
          // iOS ignores background color — fine
        })

        const { SplashScreen } = await import('@capacitor/splash-screen')
        await SplashScreen.hide().catch(() => {})
      } catch {
        // Web browser — no-op
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  return null
}
