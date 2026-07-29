'use client'

import {
  motion,
  useMotionTemplate,
  useSpring,
  useTransform,
} from 'framer-motion'
import Image from 'next/image'
import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import type { SpiderCard } from '@/data/cards'

const MAX_TILT = 12
const MAX_TILT_FILL = 10
const SPRING = { stiffness: 150, damping: 18, mass: 0.5 }

type HolographicCardProps = {
  card: SpiderCard
  interactive?: boolean
  className?: string
  scale?: number
  /** Fill parent instead of fixed pixel width */
  fillParent?: boolean
}

export function HolographicCard({
  card,
  interactive = true,
  className = '',
  scale = 1,
  fillParent = false,
}: HolographicCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const rotateX = useSpring(0, SPRING)
  const rotateY = useSpring(0, SPRING)
  const lightX = useSpring(50, SPRING)
  const lightY = useSpring(50, SPRING)
  const glare = useSpring(0.35, SPRING)

  const foilAngle = useTransform(
    [rotateX, rotateY],
    ([rx, ry]) => 125 + Number(rx) * 4 + Number(ry) * 6,
  )
  const foilShift = useTransform(
    [rotateX, rotateY],
    ([rx, ry]) => `${50 + Number(ry) * 2}% ${50 + Number(rx) * 2}%`,
  )
  const conic = useTransform(
    [rotateX, rotateY],
    ([rx, ry]) => Number(ry) * 10 - Number(rx) * 6,
  )

  const foil = useMotionTemplate`linear-gradient(${foilAngle}deg, transparent 10%, rgba(255,80,120,0.35) 35%, rgba(80,200,255,0.4) 50%, rgba(255,220,100,0.35) 65%, transparent 90%)`
  const iridescent = useMotionTemplate`conic-gradient(from ${conic}deg at ${foilShift}, rgba(255,60,90,0.35), rgba(80,180,255,0.3), rgba(255,200,80,0.28), rgba(180,80,255,0.3), rgba(255,60,90,0.35))`
  const specular = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.25) 22%, transparent 55%)`

  const maxTilt = fillParent ? MAX_TILT_FILL : MAX_TILT

  const reset = useCallback(() => {
    rotateX.set(0)
    rotateY.set(0)
    lightX.set(50)
    lightY.set(50)
    glare.set(0.35)
  }, [glare, lightX, lightY, rotateX, rotateY])

  const onMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!interactive || !ref.current) return
      const rect = ref.current.getBoundingClientRect()
      const px = (e.clientX - rect.left) / rect.width
      const py = (e.clientY - rect.top) / rect.height
      const nx = Math.min(1, Math.max(0, px))
      const ny = Math.min(1, Math.max(0, py))
      rotateY.set((nx * 2 - 1) * maxTilt)
      rotateX.set(-(ny * 2 - 1) * maxTilt)
      lightX.set(nx * 100)
      lightY.set(ny * 100)
      glare.set(0.45 + Math.hypot(nx - 0.5, ny - 0.5) * 0.9)
    },
    [glare, interactive, lightX, lightY, maxTilt, rotateX, rotateY],
  )

  return (
    <motion.div
      ref={ref}
      className={`relative select-none ${className}`}
      style={{
        width: fillParent ? '100%' : 292 * scale,
        height: fillParent ? '100%' : undefined,
        aspectRatio: fillParent ? undefined : '680 / 1024',
        rotateX: interactive ? rotateX : 0,
        rotateY: interactive ? rotateY : 0,
        transformPerspective: 1100,
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
      onPointerMove={onMove}
      onPointerLeave={interactive ? reset : undefined}
    >
      {/* Clip/radius on the face only — outer wrapper stays visible so tilt isn't cropped */}
      <div
        className="absolute inset-0 overflow-hidden rounded-[16px]"
        style={{
          // box-shadow avoids Safari drop-shadow “ghost card” under the art
          boxShadow: interactive
            ? `0 18px 36px rgba(0,0,0,0.55), 0 0 28px ${card.accent}44`
            : undefined,
        }}
      >
        <Image
          src={card.src}
          alt={`${card.name} collectible card`}
          fill
          className="object-cover"
          sizes="(max-width: 767px) 80vw, 336px"
          priority
          draggable={false}
        />

        <motion.div
          className="pointer-events-none absolute inset-0 mix-blend-color-dodge"
          style={{ background: iridescent, opacity: 0.55 }}
        />
        <motion.div
          className="pointer-events-none absolute inset-0 mix-blend-overlay"
          style={{ background: foil, opacity: 0.85 }}
        />
        <motion.div
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{ background: specular, opacity: glare }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay"
          style={{
            backgroundImage:
              'repeating-linear-gradient(105deg, rgba(255,255,255,0.08) 0 1px, transparent 1px 3px)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 rounded-[16px]"
          style={{
            boxShadow:
              'inset 0 0 0 1.5px rgba(255,255,255,0.28), inset 0 0 24px rgba(255,255,255,0.06)',
            background:
              'linear-gradient(145deg, rgba(255,255,255,0.35) 0%, transparent 18%, transparent 82%, rgba(255,255,255,0.2) 100%)',
            mixBlendMode: 'soft-light',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-40 mix-blend-screen"
          style={{
            background: `radial-gradient(ellipse at 30% 20%, ${card.accent}55, transparent 45%)`,
          }}
        />
      </div>
    </motion.div>
  )
}
