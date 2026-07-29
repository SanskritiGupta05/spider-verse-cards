'use client'

import { motion } from 'framer-motion'
import type { SpiderCard } from '@/data/cards'
import { HolographicCard } from './HolographicCard'

type ShowcaseScreenProps = {
  card: SpiderCard
  onRevealAgain: () => void
}

export function ShowcaseScreen({ card, onRevealAgain }: ShowcaseScreenProps) {
  const secondary = card.accentSecondary ?? card.accent

  return (
    <motion.div
      className="showcase-screen absolute inset-0 z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
    >
      {/* Showcase atmosphere: soft accent wash + rotating sunburst rays */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 72% 55% at 50% 42%, ${card.accent}44 0%, transparent 62%),
              radial-gradient(ellipse 50% 40% at 22% 72%, ${secondary}30 0%, transparent 55%),
              radial-gradient(ellipse 48% 36% at 78% 28%, ${card.accent}22 0%, transparent 52%)
            `,
          }}
        />

        <motion.div
          className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2"
          style={{
            width: 'max(180vmax, 160vh)',
            height: 'max(180vmax, 160vh)',
          }}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1.06, rotate: 360 }}
          transition={{
            opacity: { duration: 0.45 },
            scale: { duration: 0.8, ease: [0.32, 0.72, 0, 1] },
            rotate: { duration: 48, ease: 'linear', repeat: Infinity },
          }}
        >
          <div
            className="absolute inset-[-4%] rounded-full blur-2xl"
            style={{
              background: `radial-gradient(circle, ${card.accent}40 0%, transparent 62%)`,
              opacity: 0.4,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, ${card.accent} 0%, ${secondary} 50%, ${card.accent} 100%)`,
              opacity: 0.68,
              WebkitMaskImage: 'url(/assets/ui/sunburst.svg)',
              maskImage: 'url(/assets/ui/sunburst.svg)',
              WebkitMaskSize: 'cover',
              maskSize: 'cover',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          />
        </motion.div>

        <div
          className="absolute left-1/2 top-[44%] h-[min(48vh,380px)] w-[min(62vw,240px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: card.accent, opacity: 0.2 }}
        />
      </div>

      <header className="showcase-screen__header relative z-10 shrink-0">
        <motion.h1
          className="font-saira text-center font-semibold uppercase"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          style={{
            letterSpacing: 'clamp(2px, 0.8vw, 3.96px)',
            backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #d21b1c 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            filter:
              'drop-shadow(0px 4px 4px rgba(0,0,0,0.9)) drop-shadow(0px 4px 4px rgba(255,0,0,0.33))',
          }}
        >
          <span className="block text-[clamp(15px,4vw,20px)] leading-tight">
            Here&apos;s your
          </span>
          <span className="block text-[clamp(18px,5vw,24px)] leading-tight">
            Spider-Verse!
          </span>
        </motion.h1>
      </header>

      <div className="showcase-screen__card relative z-10">
        <motion.div
          className="showcase-card-wrap"
          initial={{ opacity: 0, scale: 0.94, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
        >
          <HolographicCard card={card} interactive fillParent className="absolute inset-0" />
        </motion.div>
      </div>

      <footer className="showcase-screen__footer relative z-10 shrink-0">
        <motion.div
          className="showcase-screen__meta"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
        >
          <p className="font-saira text-[10px] font-semibold uppercase tracking-[3.2px] text-white/50">
            {card.rarity} · {card.earth}
          </p>
          <h2 className="font-saira text-[clamp(15px,4.2vw,18px)] font-semibold uppercase tracking-[1.5px] text-white">
            {card.name}
          </h2>
          <p
            className="font-saira text-[clamp(10px,2.8vw,12px)] leading-snug tracking-[0.02em] text-white/75 italic"
            style={{ textShadow: `0 0 24px ${card.accent}55` }}
          >
            &ldquo;{card.quote}&rdquo;
          </p>
        </motion.div>

        <motion.button
          type="button"
          onClick={onRevealAgain}
          className="font-saira relative shrink-0 overflow-hidden rounded-full border px-7 py-2.5 text-[clamp(12px,3.2vw,14px)] font-semibold uppercase tracking-[2px] text-white backdrop-blur-md"
          style={{
            borderColor: `${card.accent}88`,
            background: `${card.accent}22`,
            boxShadow: `0 0 20px ${card.accent}33`,
          }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, type: 'spring', stiffness: 160, damping: 18 }}
        >
          Reveal Again
        </motion.button>
      </footer>
    </motion.div>
  )
}
