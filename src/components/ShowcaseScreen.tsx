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
      {/* Soft accent bloom — keeps screen transparent so sunburst rays show through */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background: `
            radial-gradient(ellipse 55% 42% at 50% 45%, ${card.accent}33 0%, transparent 70%),
            radial-gradient(ellipse 40% 30% at 30% 60%, ${secondary}22 0%, transparent 65%)
          `,
        }}
      />
      <motion.div
        className="pointer-events-none absolute left-1/2 top-[44%] h-[min(52vh,420px)] w-[min(70vw,280px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        aria-hidden
        style={{ background: card.accent }}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 0.32, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
      />

      <header className="showcase-screen__header shrink-0">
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

      <div className="showcase-screen__card">
        <motion.div
          className="showcase-card-wrap"
          initial={{ opacity: 0, scale: 0.94, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
        >
          <HolographicCard card={card} interactive fillParent className="absolute inset-0" />
        </motion.div>
      </div>

      <footer className="showcase-screen__footer shrink-0">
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
