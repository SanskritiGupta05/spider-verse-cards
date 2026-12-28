'use client'

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
} from 'framer-motion'
import Image from 'next/image'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { CARDS, type ExperiencePhase, type SpiderCard } from '@/data/cards'
import { appleEase, appleSpring } from '@/lib/motion'
import {
  CARD_H,
  CARD_W,
  ORBIT,
  SHUFFLE_TIMING,
  createProfiles,
  evaluateOrbitPose,
  evaluateDeckPose,
  seedDeckStart,
  spinEnergy,
  springStep,
  type CardMotionProfile,
  type CardPose,
} from '@/lib/shufflePhysics'

const HERO_W = 298
const HERO_H = (HERO_W * 1024) / 680
const POSE_KEYS = ['x', 'y', 'z', 'rotateX', 'rotateY', 'rotateZ', 'scale'] as const

type CardOrbitStageProps = {
  phase: ExperiencePhase
  selectedId: string | null
  /** The enlarged card's face, so the showcase can take over from its exact position */
  heroRef: RefObject<HTMLDivElement | null>
  onOrbitReady: () => void
  onOrbitComplete: () => void
  onSelectComplete: () => void
  onRevealComplete: () => void
}

/** Where the chosen card was in the pack when it was picked, relative to stage center */
type HeroOrigin = {
  x: number
  y: number
  scale: number
  rotateX: number
  rotateY: number
  rotateZ: number
}

type CardState = { pose: CardPose; vel: CardPose }

function poseTransform(p: CardPose) {
  return `perspective(1400px) translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, ${p.z.toFixed(2)}px) scale(${p.scale.toFixed(4)}) rotateX(${p.rotateX.toFixed(2)}deg) rotateY(${p.rotateY.toFixed(2)}deg) rotateZ(${p.rotateZ.toFixed(2)}deg)`
}

function mixPose(a: CardPose, b: CardPose, t: number): CardPose {
  const out = { ...a }
  for (const k of POSE_KEYS) out[k] = a[k] + (b[k] - a[k]) * t
  return out
}

/** Quintic ease: zero velocity and acceleration at both ends */
function smoother(t: number) {
  const c = Math.min(1, Math.max(0, t))
  return c * c * c * (c * (c * 6 - 15) + 10)
}

/** Fixed small steps, so the springs feel the same at 60Hz, 120Hz or after a slow frame */
function followPose(state: CardState, target: CardPose, dt: number, stiff: number, damp: number) {
  const steps = Math.max(1, Math.ceil(dt * 120))
  const h = dt / steps
  for (let n = 0; n < steps; n++) {
    for (const k of POSE_KEYS) {
      const r = springStep(state.pose[k], state.vel[k], target[k], h, stiff, damp)
      state.pose[k] = r.pos
      state.vel[k] = r.vel
    }
  }
}

export function CardOrbitStage({
  phase,
  selectedId,
  heroRef,
  onOrbitReady,
  onOrbitComplete,
  onSelectComplete,
  onRevealComplete,
}: CardOrbitStageProps) {
  const [profiles] = useState(() =>
    createProfiles(CARDS.length, Math.floor(Math.random() * 800) + 1),
  )
  const [heroOrigin, setHeroOrigin] = useState<HeroOrigin | null>(null)

  const rootRef = useRef<HTMLDivElement>(null)
  const packRef = useRef<HTMLDivElement>(null)
  const cardEls = useRef<Array<HTMLDivElement | null>>([])
  const latest = useRef({
    selectedId,
    onOrbitReady,
    onOrbitComplete,
    onSelectComplete,
    onRevealComplete,
  })

  useEffect(() => {
    latest.current = {
      selectedId,
      onOrbitReady,
      onOrbitComplete,
      onSelectComplete,
      onRevealComplete,
    }
  })

  const selectedCard = CARDS.find((c) => c.id === selectedId) ?? null
  const showOrbitCards = phase !== 'holographic'
  const showHero = phase === 'select' || phase === 'reveal' || phase === 'holographic'
  const shuffling = phase === 'enter' || phase === 'orbit'

  /**
   * One clock drives the whole sequence. Every card is written straight to the
   * DOM once per frame, using only transforms, so nothing has to repaint.
   */
  useEffect(() => {
    const { stackHoldMs, wakeMs, prepareMs, orbitDurationMs, coastDecay, revealMs } =
      SHUFFLE_TIMING
    const states: CardState[] = profiles.map((profile) => ({
      pose: seedDeckStart(profile),
      vel: { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 0 },
    }))
    const ranks: number[] = []

    let step: 'enter' | 'orbit' | 'select' | 'reveal' = 'enter'
    let raf = 0
    let last = 0
    let elapsed = 0
    let time = 0
    let angle = 0
    let speed = 0
    let energy = 0

    const goTo = (next: typeof step) => {
      step = next
      elapsed = 0
    }

    const captureHeroOrigin = () => {
      const index = CARDS.findIndex((c) => c.id === latest.current.selectedId)
      const el = cardEls.current[index]
      const root = rootRef.current
      if (!el || !root) return
      const rootRect = root.getBoundingClientRect()
      const rect = el.getBoundingClientRect()
      const stageScale = rootRect.width / root.offsetWidth || 1
      const { rotateX, rotateY, rotateZ } = states[index].pose
      setHeroOrigin({
        x: (rect.left + rect.width / 2 - rootRect.left - rootRect.width / 2) / stageScale,
        y: (rect.top + rect.height / 2 - rootRect.top - rootRect.height / 2) / stageScale,
        scale: rect.height / stageScale / HERO_H,
        rotateX,
        rotateY,
        rotateZ,
      })
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const ms = last ? Math.min(50, Math.max(0, now - last)) : 0
      last = now
      elapsed += ms
      const dt = ms / 1000

      if (step === 'enter' && elapsed >= prepareMs) {
        goTo('orbit')
        latest.current.onOrbitReady()
      } else if (step === 'orbit' && elapsed >= orbitDurationMs) {
        captureHeroOrigin()
        goTo('select')
        latest.current.onOrbitComplete()
      } else if (step === 'select' && speed < 0.01) {
        goTo('reveal')
        latest.current.onSelectComplete()
      } else if (step === 'reveal' && elapsed >= revealMs) {
        cancelAnimationFrame(raf)
        latest.current.onRevealComplete()
        return
      }

      if (step === 'orbit') {
        energy = spinEnergy(elapsed)
        speed = ORBIT.cruiseSpeed * energy
        time += dt
      } else if (step !== 'enter') {
        speed *= Math.pow(coastDecay, ms / 16.67)
        energy *= Math.pow(0.97, ms / 16.67)
        time += dt * 0.4
      }
      angle += (speed * 0.065 * ms) / 16.67

      const wake = smoother((elapsed - stackHoldMs) / wakeMs)
      const recede = step === 'select' ? smoother(elapsed / 500) : step === 'reveal' ? 1 : 0

      states.forEach((state, i) => {
        const profile = profiles[i]
        if (step === 'enter') {
          const ring = evaluateOrbitPose(profile, 0, 0.08, 0)
          followPose(state, mixPose(evaluateDeckPose(profile), ring, wake), dt, 48, 13)
        } else {
          const pose = evaluateOrbitPose(profile, angle, energy, time)
          // The rest of the pack drifts back while the chosen card comes forward
          pose.x *= 1 + 0.15 * recede
          pose.y *= 1 + 0.08 * recede
          pose.z -= 90 * recede
          pose.scale *= 1 - 0.22 * recede
          followPose(state, pose, dt, 62, 13)
        }
        const el = cardEls.current[i]
        if (el) el.style.transform = poseTransform(state.pose)
      })

      // Near cards paint over far ones; only touch the DOM when the order changes
      states
        .map((state, i) => ({ i, z: state.pose.z }))
        .sort((a, b) => a.z - b.z)
        .forEach(({ i }, rank) => {
          const el = cardEls.current[i]
          if (!el || ranks[i] === rank) return
          ranks[i] = rank
          el.style.zIndex = String(rank + 1)
        })

      // Barely-there camera — pack stays the focus
      if (packRef.current) {
        const cx = Math.sin(time * 0.45) * 3.5 * energy
        const cy = Math.cos(time * 0.35) * 2.2 * energy
        packRef.current.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) scale(${(1 + energy * 0.012).toFixed(4)})`
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [profiles])

  const theme = selectedCard?.accent ?? '#d21b1c'
  const themeSecondary = selectedCard?.accentSecondary ?? theme

  return (
    <div ref={rootRef} className="absolute inset-0 z-30 overflow-hidden">
      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={{
          opacity: showHero ? 0.45 : shuffling ? 0.22 : 0,
        }}
        transition={{ duration: 0.6, ease: appleEase, type: 'tween' }}
        style={{
          background: `
            radial-gradient(ellipse 70% 55% at 50% 48%, ${theme}22 0%, transparent 62%),
            radial-gradient(ellipse 50% 40% at 30% 55%, ${themeSecondary}14 0%, transparent 55%),
            radial-gradient(ellipse 45% 35% at 70% 45%, ${theme}12 0%, transparent 50%)
          `,
        }}
      />

      {/* Rays: lowest layer on the stage, always behind every card */}
      <motion.div
        className="sunburst pointer-events-none absolute left-1/2 top-[46%] z-0 -translate-x-1/2 -translate-y-1/2"
        style={{ willChange: 'transform, opacity' }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{
          opacity: phase === 'holographic' ? 0.68 : shuffling ? 0.38 : 0.55,
          scale: phase === 'holographic' ? 1.06 : 1,
        }}
        transition={appleSpring.gentle}
        aria-hidden
      >
        <div className="sunburst__spin">
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle, ${theme}26 0%, transparent 62%)`,
            }}
          />
          <div
            className="sunburst__rays absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(180deg, ${theme} calc(50% - var(--ray-span)), ${themeSecondary} 50%, ${theme} calc(50% + var(--ray-span)))`,
            }}
          />
        </div>
      </motion.div>

      {/* Circular pack around shared center */}
      {showOrbitCards && (
        <div
          ref={packRef}
          className="absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-300 ease-out"
          style={{
            perspective: 1500,
            perspectiveOrigin: '50% 46%',
            opacity: phase === 'reveal' ? 0 : 1,
            willChange: 'transform, opacity',
          }}
        >
          {CARDS.map((card, i) => (
            <OrbitCard
              key={card.id}
              card={card}
              profile={profiles[i]}
              hidden={showHero && card.id === selectedId}
              setEl={(el) => {
                cardEls.current[i] = el
              }}
            />
          ))}
        </div>
      )}

      {showHero && selectedCard && heroOrigin && (
        <HeroReveal
          card={selectedCard}
          phase={phase}
          origin={heroOrigin}
          faceRef={heroRef}
        />
      )}

      <AnimatePresence>
        {phase === 'reveal' && selectedCard && (
          <>
            <motion.div
              className="pointer-events-none absolute inset-0 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.85, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, times: [0, 0.18, 1], ease: appleEase, type: 'tween' }}
              style={{
                background: `radial-gradient(circle at 50% 46%, rgba(255,255,255,0.9) 0%, ${selectedCard.accent}55 28%, transparent 62%)`,
              }}
            />
            <motion.div
              className="pointer-events-none absolute left-1/2 top-[46%] z-[45] h-[120px] w-[120px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
              style={{ borderColor: selectedCard.accent }}
              initial={{ scale: 0.4, opacity: 0.9 }}
              animate={{ scale: 8, opacity: 0 }}
              transition={{ duration: 0.7, ease: appleEase, type: 'tween' }}
            />
            <motion.div
              className="pointer-events-none absolute left-1/2 top-[46%] z-[45] h-[80px] w-[80px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background: `radial-gradient(circle, ${selectedCard.accent}88 0%, transparent 70%)`,
              }}
              initial={{ scale: 0.2, opacity: 0.8 }}
              animate={{ scale: 6, opacity: 0 }}
              transition={{ duration: 0.55, ease: appleEase, type: 'tween' }}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function HeroReveal({
  card,
  phase,
  origin,
  faceRef,
}: {
  card: SpiderCard
  phase: ExperiencePhase
  origin: HeroOrigin
  faceRef: RefObject<HTMLDivElement | null>
}) {
  const isSelect = phase === 'select'
  const isReveal = phase === 'reveal'

  const x = useMotionValue(origin.x)
  const y = useMotionValue(origin.y)
  const scale = useMotionValue(origin.scale)
  const rotateX = useMotionValue(origin.rotateX)
  const rotateY = useMotionValue(origin.rotateY)
  const rotateZ = useMotionValue(origin.rotateZ)

  // Springs on motion values keep their velocity, so select flows into reveal
  useEffect(() => {
    if (!isSelect && !isReveal) return
    const spring = isSelect
      ? { type: 'spring' as const, stiffness: 95, damping: 18 }
      : { type: 'spring' as const, stiffness: 190, damping: 19 }
    const controls = [
      animate(x, 0, spring),
      animate(y, isSelect ? 10 : 0, spring),
      animate(scale, isSelect ? 0.92 : 1.05, isSelect ? spring : { ...spring, velocity: 3.2 }),
      animate(rotateX, isSelect ? 4 : 0, spring),
      animate(rotateY, isSelect ? -8 : 0, spring),
      animate(rotateZ, 0, spring),
    ]
    return () => controls.forEach((c) => c.stop())
  }, [isReveal, isSelect, rotateX, rotateY, rotateZ, scale, x, y])

  return (
    <div
      className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
      style={{ perspective: 1600 }}
    >
      <motion.div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,0.55) 85%)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: isSelect ? 0.2 : isReveal ? 0.4 : 0 }}
        transition={{ duration: 0.4, ease: appleEase, type: 'tween' }}
      />

      <motion.div
        className="relative shrink-0"
        style={{
          width: HERO_W,
          height: HERO_H,
          x,
          y,
          scale,
          rotateX,
          rotateY,
          rotateZ,
          willChange: 'transform',
        }}
      >
        <motion.div
          className="absolute -inset-24"
          style={{
            background: `radial-gradient(closest-side, ${card.accent} 0%, ${card.accent}88 45%, transparent 100%)`,
            willChange: 'opacity',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: isSelect ? 0.22 : isReveal ? 0.4 : 0 }}
          transition={{ duration: 0.4, ease: appleEase, type: 'tween' }}
        />

        <motion.div
          className="absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: `conic-gradient(from 0deg, transparent, ${card.accent}88, transparent 40%, ${card.accent}55, transparent 70%)`,
            maskImage:
              'radial-gradient(circle, transparent 58%, #000 62%, #000 68%, transparent 72%)',
            WebkitMaskImage:
              'radial-gradient(circle, transparent 58%, #000 62%, #000 68%, transparent 72%)',
            willChange: 'transform, opacity',
          }}
          initial={{ opacity: 0, rotate: 0, scale: 0.7 }}
          animate={{
            opacity: isSelect ? 0.4 : isReveal ? 0.7 : 0,
            rotate: isSelect ? 40 : 220,
            scale: isSelect ? 1 : 1.15,
          }}
          transition={
            isSelect ? appleSpring.soft : { duration: 0.65, ease: appleEase, type: 'tween' }
          }
        />

        {/* The showcase card takes over from this exact spot, so hide rather than fade */}
        <div
          ref={faceRef}
          className="absolute inset-0 overflow-hidden rounded-[16px]"
          style={{
            boxShadow: `0 32px 70px rgba(0,0,0,0.55), 0 0 60px ${card.accent}88`,
            visibility: isSelect || isReveal ? 'visible' : 'hidden',
          }}
        >
          <Image
            src={card.src}
            alt={card.name}
            fill
            className="object-cover"
            sizes="320px"
            priority
            decoding="sync"
            draggable={false}
          />
          {isReveal && (
            <motion.div
              className="absolute inset-0"
              initial={{ x: '-120%', opacity: 0 }}
              animate={{ x: '120%', opacity: [0, 0.75, 0] }}
              transition={{ duration: 0.55, ease: appleEase, type: 'tween' }}
              style={{
                background:
                  'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.55) 48%, rgba(180,220,255,0.35) 52%, transparent 70%)',
                willChange: 'transform, opacity',
              }}
            />
          )}
        </div>
      </motion.div>
    </div>
  )
}

function OrbitCard({
  card,
  profile,
  hidden,
  setEl,
}: {
  card: SpiderCard
  profile: CardMotionProfile
  hidden: boolean
  setEl: (el: HTMLDivElement | null) => void
}) {
  // Starting pose only — the stage loop owns transform and z-index after mount
  const [initialTransform] = useState(() => poseTransform(seedDeckStart(profile)))

  return (
    <div
      ref={setEl}
      className="absolute will-change-transform"
      style={{
        width: CARD_W,
        height: CARD_H,
        transform: initialTransform,
        visibility: hidden ? 'hidden' : 'visible',
      }}
    >
      <div
        className="pointer-events-none absolute left-1/2 top-[86%] h-[32%] w-[110%] -translate-x-1/2"
        style={{
          background: 'radial-gradient(closest-side, rgba(0,0,0,0.55) 0%, transparent 100%)',
        }}
        aria-hidden
      />
      <div
        className="relative h-full w-full overflow-hidden rounded-[10px] bg-[#0b0b0d]"
        style={{ boxShadow: '0 18px 26px rgba(0,0,0,0.42)' }}
      >
        <Image
          src={card.src}
          alt={card.name}
          fill
          className="object-cover"
          sizes="140px"
          loading="eager"
          decoding="sync"
          draggable={false}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(118deg, transparent 34%, rgba(255,255,255,0.08) 48%, transparent 68%)',
          }}
        />
      </div>
    </div>
  )
}
