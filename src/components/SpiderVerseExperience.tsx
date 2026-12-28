'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CARDS, type ExperiencePhase } from '@/data/cards'
import { Atmosphere } from './effects/Atmosphere'
import { LandingStage } from './LandingStage'
import { CardOrbitStage } from './CardOrbitStage'
import { ShowcaseScreen } from './ShowcaseScreen'

function pickRandomCardId() {
  return CARDS[Math.floor(Math.random() * CARDS.length)].id
}

export function SpiderVerseExperience() {
  const [phase, setPhase] = useState<ExperiencePhase>('landing')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [landingExit, setLandingExit] = useState(false)
  const [replay, setReplay] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  // Held so the browser keeps the decoded artwork around
  const preloaded = useRef<HTMLImageElement[]>([])

  // Download and decode the cards while the landing is idle, so the shuffle doesn't hitch
  useEffect(() => {
    const t = window.setTimeout(() => {
      preloaded.current = CARDS.map((card) => {
        const img = new window.Image()
        img.src = card.src
        img.decode().catch(() => {})
        return img
      })
    }, 600)
    return () => window.clearTimeout(t)
  }, [])

  const selected = CARDS.find((c) => c.id === selectedId) ?? null

  const beginReveal = useCallback(() => {
    if (phase !== 'landing') return
    setLandingExit(true)
    setPhase('transition')

    window.setTimeout(() => {
      setPhase('enter')
    }, 500)
  }, [phase])

  const onOrbitReady = useCallback(() => {
    // Pick early for subtle theme foreshadow; hero layer still waits for select
    const id = pickRandomCardId()
    setSelectedId(id)
    setPhase('orbit')
  }, [])

  const onOrbitComplete = useCallback(() => {
    setPhase('select')
  }, [])

  const onSelectComplete = useCallback(() => {
    setPhase('reveal')
  }, [])

  const onRevealComplete = useCallback(() => {
    setPhase('holographic')
  }, [])

  const revealAgain = useCallback(() => {
    setSelectedId(null)
    setLandingExit(false)
    setReplay(true)
    setPhase('landing')
  }, [])

  const showCards =
    phase === 'enter' ||
    phase === 'orbit' ||
    phase === 'select' ||
    phase === 'reveal' ||
    phase === 'holographic'

  return (
    <main className="spider-experience relative h-full min-h-0 w-full overflow-hidden bg-[#060101] supports-[height:100dvh]:min-h-[100dvh]">
      <Atmosphere
        intensify={phase === 'reveal' || phase === 'holographic' || phase === 'select'}
        tint={selected?.accent ?? '#d21b1c'}
        tintSecondary={selected?.accentSecondary ?? selected?.accent ?? '#8B0A0F'}
      />

      {/* Transition web pull */}
      <AnimatePresence>
        {phase === 'transition' && (
          <motion.div
            className="pointer-events-none absolute inset-0 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4, ease: 'easeInOut' } }}
            transition={{ duration: 0.25 }}
          >
            <motion.div
              className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              initial={{ scale: 0.03, opacity: 0.8 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], type: 'tween' }}
              style={{
                background:
                  'radial-gradient(closest-side, #d21b1c 0%, #d21b1c 60%, transparent 100%)',
                willChange: 'transform, opacity',
              }}
            />
            <motion.div
              className="absolute inset-0 bg-black"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ duration: 0.5, ease: 'easeInOut', type: 'tween' }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.7) 55%, #000 100%)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {(phase === 'landing' || phase === 'transition') && (
        <LandingStage onReveal={beginReveal} exiting={landingExit} fadeIn={replay} />
      )}

      {showCards && (
        <CardOrbitStage
          phase={phase}
          selectedId={selectedId}
          heroRef={heroRef}
          onOrbitReady={onOrbitReady}
          onOrbitComplete={onOrbitComplete}
          onSelectComplete={onSelectComplete}
          onRevealComplete={onRevealComplete}
        />
      )}

      {phase === 'holographic' && selected && (
        <ShowcaseScreen card={selected} heroRef={heroRef} onRevealAgain={revealAgain} />
      )}
    </main>
  )
}
