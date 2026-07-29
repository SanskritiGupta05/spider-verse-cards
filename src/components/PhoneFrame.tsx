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
 * Scales children to a fixed mobile artboard that covers the phone screen.
 * Uses "cover" scaling so there are no top/bottom letterbox gaps.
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
  const [showFrame, setShowFrame] = useState(false)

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
      <div className="fixed inset-0 w-full overflow-hidden">{children}</div>
    )
  }

  const screenStyle = {
    // Clear Dynamic Island + home indicator inside the scaled canvas
    ['--app-safe-top' as string]: '59px',
    ['--app-safe-bottom' as string]: '28px',
  } satisfies CSSProperties

  return (
    <div className="phone-showcase relative flex h-[100svh] w-full items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% 42%, #2a080c 0%, #0c0203 52%, #050101 100%)',
          }}
        />
        <div
          className="absolute left-1/2 top-[38%] h-[min(70vh,640px)] w-[min(70vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(210,27,28,0.35) 0%, rgba(210,27,28,0.08) 45%, transparent 70%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.06) 0 1px, transparent 1.5px), radial-gradient(circle at 70% 60%, rgba(255,180,180,0.05) 0 1px, transparent 1.5px), radial-gradient(circle at 40% 80%, rgba(255,255,255,0.04) 0 1px, transparent 1.5px)',
            backgroundSize: '120px 120px, 180px 180px, 90px 90px',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)',
          }}
        />
      </div>

      <div className="phone-device relative z-10">
        <div
          className="pointer-events-none absolute -inset-6 rounded-[3.5rem] opacity-70 blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(210,27,28,0.22) 0%, transparent 70%)',
          }}
          aria-hidden
        />

        <div
          className="absolute inset-0 rounded-[3rem]"
          style={{
            background:
              'linear-gradient(145deg, #3a3a3c 0%, #1c1c1e 40%, #0a0a0a 100%)',
            boxShadow:
              '0 40px 80px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.18)',
          }}
        />

        <div
          className="absolute inset-[3px] rounded-[2.85rem]"
          style={{
            background: '#000',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)',
          }}
        />

        <div
          className="phone-screen absolute inset-[11px] overflow-hidden rounded-[2.45rem] bg-[#060101]"
          style={screenStyle}
        >
          <PhoneScreenStage>{children}</PhoneScreenStage>
        </div>

        <div
          className="pointer-events-none absolute left-1/2 top-[18px] z-20 h-[35px] w-[126px] -translate-x-1/2 rounded-full bg-black"
          style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)' }}
          aria-hidden
        >
          <span className="absolute right-[28px] top-1/2 h-[10px] w-[10px] -translate-y-1/2 rounded-full bg-[#0a1a22] opacity-80" />
          <span className="absolute right-[30px] top-1/2 h-[4px] w-[4px] -translate-y-1/2 rounded-full bg-[#1a4a5c] opacity-70" />
        </div>

        <div
          className="pointer-events-none absolute -left-[3px] top-[19%] h-[28px] w-[3px] rounded-l-sm bg-[#2a2a2c]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-[3px] top-[26%] h-[52px] w-[3px] rounded-l-sm bg-[#2a2a2c]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-[3px] top-[34%] h-[52px] w-[3px] rounded-l-sm bg-[#2a2a2c]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-[3px] top-[28%] h-[80px] w-[3px] rounded-r-sm bg-[#2a2a2c]"
          aria-hidden
        />
      </div>
    </div>
  )
}
