'use client'

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'

const DESKTOP_MQ = '(min-width: 768px)'
/** Logical iPhone canvas — matches mobile-first layout units */
const DESIGN_W = 390
const DESIGN_H = 844

type PhoneFrameProps = {
  children: ReactNode
}

/**
 * Scales children to a fixed mobile artboard that fits the phone screen.
 * Keeps orbit radii, type, and banding identical to a real phone.
 */
function PhoneScreenStage({ children }: { children: ReactNode }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = hostRef.current
    if (!el) return

    const update = () => {
      const { width, height } = el.getBoundingClientRect()
      if (width <= 0 || height <= 0) return
      // Cover the screen — fill top-to-bottom with no letterbox gaps
      setScale(Math.max(width / DESIGN_W, height / DESIGN_H))
    }

    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div
      ref={hostRef}
      className="phone-screen-stage absolute inset-0 flex items-center justify-center overflow-hidden"
    >
      <div
        className="relative flex shrink-0 flex-col overflow-hidden"
        style={{
          width: DESIGN_W,
          height: DESIGN_H,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        <div className="relative h-full w-full overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

/**
 * Mobile (&lt;768px) / native Capacitor: render children unchanged.
 * Tablet & desktop: wrap the same children in a premium iPhone mockup.
 */
export function PhoneFrame({ children }: PhoneFrameProps) {
  const [showFrame, setShowFrame] = useState<boolean | null>(null)

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MQ)
    let cancelled = false

    const sync = async () => {
      let native = false
      try {
        const { Capacitor } = await import('@capacitor/core')
        native = Capacitor.isNativePlatform()
      } catch {
        native = false
      }
      if (!cancelled) setShowFrame(!native && mq.matches)
    }

    void sync()
    const onChange = () => {
      void sync()
    }
    mq.addEventListener('change', onChange)
    return () => {
      cancelled = true
      mq.removeEventListener('change', onChange)
    }
  }, [])

  if (!showFrame) {
    return (
      <div
        className={`fixed inset-0 w-full overflow-hidden ${
          // Until we know the platform, hide on desktop so the dark
          // full-bleed app doesn't flash before the white showcase.
          showFrame === null ? 'phone-frame-pending' : ''
        }`}
      >
        {children}
      </div>
    )
  }

  const screenStyle = {
    // Clear Dynamic Island + home indicator inside the scaled canvas
    ['--app-safe-top' as string]: '59px',
    ['--app-safe-bottom' as string]: '28px',
  } satisfies CSSProperties

  return (
    <div className="phone-showcase relative flex h-[100svh] w-full items-center justify-center overflow-hidden bg-white">
      <div className="phone-device relative">
        <span className="phone-button phone-button--action" aria-hidden />
        <span className="phone-button phone-button--volume-up" aria-hidden />
        <span className="phone-button phone-button--volume-down" aria-hidden />
        <span className="phone-button phone-button--power" aria-hidden />

        <div className="phone-body" aria-hidden />
        <div className="phone-bezel" aria-hidden />

        <div className="phone-screen overflow-hidden bg-[#060101]" style={screenStyle}>
          <PhoneScreenStage>{children}</PhoneScreenStage>
        </div>

        <div className="phone-island" aria-hidden>
          <span className="phone-island__lens" />
        </div>
      </div>
    </div>
  )
}
