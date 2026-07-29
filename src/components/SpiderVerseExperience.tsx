'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useState } from 'react'
import { CARDS, type ExperiencePhase } from '@/data/cards'
import { Atmosphere } from './effects/Atmosphere'
import { LandingStage } from './LandingStage'
import { CardOrbitStage } from './CardOrbitStage'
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
        <>
          {/* Reserved top band — heading never overlaps card */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-50 flex items-start justify-center"
            style={{
              height: 'var(--showcase-header)',
              paddingTop: 'calc(var(--app-safe-top) + 8px)',
            }}
          >
            <motion.h1
              className="font-saira text-center font-semibold uppercase"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
              style={{
                letterSpacing: '2.8px',
                backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #d21b1c 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                filter:
                  'drop-shadow(0px 4px 4px rgba(0,0,0,0.9)) drop-shadow(0px 4px 4px rgba(255,0,0,0.33))',
              }}
            >
              <span className="block text-[17px] leading-tight md:text-[20px]">Here&apos;s your</span>
              <span className="block text-[21px] leading-tight md:text-[24px]">Spider-Verse!</span>
            </motion.h1>
          </div>

          {/* Reserved bottom band — meta + quote + CTA */}
          <div
            className="absolute inset-x-0 bottom-0 z-50 flex flex-col items-center justify-end gap-2 px-4 pb-[max(var(--app-safe-bottom),8px)] pt-2 md:gap-3 md:px-5"
            style={{ height: 'var(--showcase-footer)' }}
          >
            <motion.div
              className="pointer-events-none max-w-[320px] text-center md:max-w-[340px]"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.65, ease: [0.32, 0.72, 0, 1] }}
            >
              <p className="font-saira text-[10px] font-semibold uppercase tracking-[3.2px] text-white/50">
                {selected.rarity} · {selected.earth}
              </p>
              <h2 className="font-saira mt-0.5 text-[18px] font-semibold uppercase tracking-[1.5px] text-white">
                {selected.name}
              </h2>
              <p
                className="font-saira mt-1.5 text-[11px] leading-[1.35] tracking-[0.02em] text-white/75 italic md:mt-2 md:text-[12px]"
                style={{
                  textShadow: `0 0 24px ${selected.accent}55`,
                }}
              >
                “{selected.quote}”
              </p>
            </motion.div>
            <div className="pointer-events-auto flex shrink-0 items-center justify-center">
              <motion.button
                type="button"
                onClick={revealAgain}
                className="font-saira relative overflow-hidden rounded-full border px-7 py-2.5 text-[14px] font-semibold uppercase tracking-[2px] text-white backdrop-blur-md"
                style={{
                  borderColor: `${selected.accent}88`,
                  background: `${selected.accent}22`,
                  boxShadow: `0 0 20px ${selected.accent}33`,
                }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.42, type: 'spring', stiffness: 160, damping: 18 }}
              >
                Reveal Again
              </motion.button>
            </div>
          </div>
        </>
      )}
    </main>
  )
}
