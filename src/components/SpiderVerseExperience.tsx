'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useState } from 'react'
import { CARDS, type ExperiencePhase } from '@/data/cards'
import { Atmosphere } from './effects/Atmosphere'
import { LandingStage } from './LandingStage'
import { CardOrbitStage } from './CardOrbitStage'
import { ShowcaseScreen } from './ShowcaseScreen'
import { SHUFFLE_TIMING } from '@/lib/shufflePhysics'

function pickRandomCardId() {
  return CARDS[Math.floor(Math.random() * CARDS.length)].id
}

export function SpiderVerseExperience() {
  const [phase, setPhase] = useState<ExperiencePhase>('landing')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [landingExit, setLandingExit] = useState(false)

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
    window.setTimeout(() => {
      setPhase('select')
    }, SHUFFLE_TIMING.orbitDurationMs)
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
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="absolute left-1/2 top-1/2 h-[20px] w-[20px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d21b1c]"
              initial={{ scale: 0.2, opacity: 0.8 }}
              animate={{ scale: 80, opacity: [0.7, 0.35, 0] }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], type: 'tween' }}
              style={{
                boxShadow: '0 0 80px 40px rgba(210,27,28,0.45)',
              }}
            />
            <motion.div
              className="absolute inset-0 bg-black"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.55, 0.85] }}
              transition={{ duration: 0.7, type: 'tween' }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.7) 55%, #000 100%)',
                backdropFilter: 'blur(8px)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {(phase === 'landing' || phase === 'transition') && (
        <LandingStage onReveal={beginReveal} exiting={landingExit} />
      )}

      {showCards && (
        <CardOrbitStage
          phase={phase}
          selectedId={selectedId}
          onOrbitReady={onOrbitReady}
          onSelectComplete={onSelectComplete}
          onRevealComplete={onRevealComplete}
        />
      )}

      {phase === 'holographic' && selected && (
        <ShowcaseScreen card={selected} onRevealAgain={revealAgain} />
      )}
    </main>
  )
}
