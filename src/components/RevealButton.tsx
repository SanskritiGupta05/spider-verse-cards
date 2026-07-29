'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'

type RevealButtonProps = {
  onClick: () => void
}

export function RevealButton({ onClick }: RevealButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Reveal My Spider"
      className="group relative mx-auto flex h-[58px] w-[318px] cursor-pointer items-center overflow-visible rounded-full border-0 bg-transparent p-[2px]"
      style={{
        background:
          'linear-gradient(180deg, rgba(255,210,210,0.95) 0%, #ff1a1a 18%, #c40000 55%, #7a0000 100%)',
      }}
      animate={{
        boxShadow: [
          '0 0 14px rgba(255, 20, 20, 0.45), 0 0 32px rgba(180, 0, 0, 0.28)',
          '0 0 22px rgba(255, 40, 40, 0.72), 0 0 48px rgba(200, 0, 0, 0.45)',
          '0 0 14px rgba(255, 20, 20, 0.45), 0 0 32px rgba(180, 0, 0, 0.28)',
        ],
      }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97, y: 2 }}
      transition={{
        scale: { type: 'spring', stiffness: 320, damping: 18 },
        y: { type: 'spring', stiffness: 320, damping: 18 },
        boxShadow: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
      }}
    >
      <span
        className="relative flex h-full w-full items-center overflow-hidden rounded-full"
        style={{
          background:
            'radial-gradient(120% 140% at 0% 50%, rgba(180,0,0,0.35) 0%, transparent 42%), radial-gradient(120% 140% at 100% 50%, rgba(180,0,0,0.35) 0%, transparent 42%), linear-gradient(180deg, #141414 0%, #070707 100%)',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -1px 0 rgba(0,0,0,0.65)',
        }}
      >
        <span
          className="pointer-events-none absolute inset-y-0 left-0 w-[72px] opacity-70"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(210,27,28,0.55) 0.9px, transparent 1px)',
            backgroundSize: '5px 5px',
            WebkitMaskImage: 'linear-gradient(90deg, #000 0%, transparent 100%)',
            maskImage: 'linear-gradient(90deg, #000 0%, transparent 100%)',
          }}
        />
        <span
          className="pointer-events-none absolute inset-y-0 right-0 w-[72px] opacity-70"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(210,27,28,0.55) 0.9px, transparent 1px)',
            backgroundSize: '5px 5px',
            WebkitMaskImage: 'linear-gradient(270deg, #000 0%, transparent 100%)',
            maskImage: 'linear-gradient(270deg, #000 0%, transparent 100%)',
          }}
        />

        {/* Thin metallic rim — not a vertical silver bar */}
        <span className="pointer-events-none absolute inset-x-6 top-[1px] h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />

        {/* Subtle L→R shine on hover only */}
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
          <span className="reveal-btn-shine absolute inset-y-0 left-0 w-[28%] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        </span>

        <span className="relative z-10 flex w-[58px] shrink-0 items-center justify-center">
          <Image
            src="/assets/ui/spider-icon.png"
            alt=""
            width={28}
            height={28}
            className="object-contain mix-blend-lighten drop-shadow-[0_0_8px_rgba(255,40,40,0.65)]"
            priority
          />
        </span>

        <span className="h-7 w-px shrink-0 bg-[#5a0000]" />

        <span className="font-saira relative z-10 flex flex-1 items-center justify-center px-2 text-[15px] font-bold uppercase italic tracking-[0.14em] text-white">
          Reveal My Spider
        </span>

        <span className="h-7 w-px shrink-0 bg-[#5a0000]" />

        <span className="relative z-10 flex w-[48px] shrink-0 items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path
              d="M5 2.5L9.5 7L5 11.5"
              stroke="#ff1a1a"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>
    </motion.button>
  )
}
