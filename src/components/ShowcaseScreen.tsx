'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import type { SpiderCard } from '@/data/cards'
import { HolographicCard } from './HolographicCard'

type ShowcaseScreenProps = {
  card: SpiderCard
  /** The big card from the reveal, still in place when this screen mounts */
  heroRef: RefObject<HTMLDivElement | null>
  onRevealAgain: () => void
}

export function ShowcaseScreen({ card, heroRef, onRevealAgain }: ShowcaseScreenProps) {
  const secondary = card.accentSecondary ?? card.accent
  const cardRef = useRef<HTMLDivElement>(null)

  // Start exactly where the reveal left the card, then glide into place
  useLayoutEffect(() => {
    const el = cardRef.current
    const hero = heroRef.current
    if (!el || !hero) return
    const from = hero.getBoundingClientRect()
    const to = el.getBoundingClientRect()
    const stageScale = to.width / el.offsetWidth || 1
    const dx = (from.left + from.width / 2 - to.left - to.width / 2) / stageScale
    const dy = (from.top + from.height / 2 - to.top - to.height / 2) / stageScale
    const glide = el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` },
        { transform: 'none' },
      ],
      { duration: 650, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
    )
    return () => glide.cancel()
  }, [heroRef])

  return (
    <div className="showcase-screen absolute inset-0 z-50">
      {/* Soft accent wash. The rays belong to CardOrbitStage, behind this screen */}
      <motion.div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
        aria-hidden
      >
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

        <div
          className="absolute left-1/2 top-[44%] h-[min(48vh,380px)] w-[min(62vw,240px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: card.accent, opacity: 0.2 }}
        />
      </motion.div>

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
        <div ref={cardRef} className="showcase-card-wrap">
          <HolographicCard card={card} interactive fillParent className="absolute inset-0" />
          {/* Plain face on top, fading away so the foil effects ease in */}
          <motion.div
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[16px]"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
            aria-hidden
          >
            <Image src={card.src} alt="" fill className="object-cover" sizes="336px" priority decoding="sync" />
          </motion.div>
        </div>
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
    </div>
  )
}
