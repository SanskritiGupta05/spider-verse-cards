'use client'

import { motion } from 'framer-motion'
import { useMemo } from 'react'

type AtmosphereProps = {
  intensify?: boolean
  tint?: string
  tintSecondary?: string
}

export function Atmosphere({
  intensify = false,
  tint = '#d21b1c',
  tintSecondary,
}: AtmosphereProps) {
  const secondary = tintSecondary ?? tint

  const dust = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        size: 1 + (i % 3),
        delay: (i % 10) * 0.45,
        duration: 6 + (i % 5),
      })),
    [],
  )

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0 transition-[background] duration-700"
        style={{
          background: intensify
            ? `
            radial-gradient(ellipse 65% 50% at 50% 40%, ${tint}38 0%, transparent 58%),
            radial-gradient(ellipse 50% 40% at 20% 70%, ${secondary}22 0%, transparent 55%),
            radial-gradient(ellipse 45% 35% at 80% 25%, ${tint}18 0%, transparent 50%),
            radial-gradient(ellipse 90% 60% at 50% 100%, ${secondary}16 0%, transparent 52%),
            #060101
          `
            : `
            radial-gradient(ellipse 65% 50% at 50% 42%, ${tint}28 0%, transparent 58%),
            radial-gradient(ellipse 50% 40% at 22% 70%, ${secondary}16 0%, transparent 55%),
            radial-gradient(ellipse 45% 35% at 80% 25%, ${tint}12 0%, transparent 50%),
            radial-gradient(ellipse 90% 70% at 50% 100%, ${secondary}10 0%, transparent 50%),
            #060101
          `,
        }}
      />

      <motion.div
        className="absolute left-1/2 top-[42%] h-[42vmin] w-[42vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background: `radial-gradient(circle, ${tint} 0%, ${secondary}66 55%, transparent 72%)`,
          willChange: 'transform, opacity',
        }}
        animate={{
          opacity: intensify ? [0.14, 0.24, 0.14] : [0.08, 0.14, 0.08],
          scale: intensify ? [1, 1.08, 1] : [1, 1.04, 1],
        }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {dust.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            background: p.id % 4 === 0 ? tint : '#ffffff',
            animation: `dust-float ${p.duration}s ease-in-out ${p.delay}s infinite`,
            opacity: intensify ? 0.34 : 0.28,
          }}
        />
      ))}

      <div className="grain-layer" />

      <div
        className="absolute inset-0"
        style={{
          background: intensify
            ? 'radial-gradient(ellipse 78% 72% at 50% 45%, transparent 40%, rgba(0,0,0,0.62) 100%)'
            : 'radial-gradient(ellipse 75% 70% at 50% 45%, transparent 35%, rgba(0,0,0,0.78) 100%)',
          animation: 'vignette-breathe 5.5s ease-in-out infinite',
        }}
      />
    </div>
  )
}
