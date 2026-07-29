'use client'

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  type MotionValue,
} from 'framer-motion'
import Image from 'next/image'
import { useEffect, useMemo, useRef } from 'react'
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
} from '@/lib/shufflePhysics'
import { HolographicCard } from './HolographicCard'

type CardOrbitStageProps = {
  phase: ExperiencePhase
  selectedId: string | null
  onOrbitReady: () => void
  onSelectComplete: () => void
  onRevealComplete: () => void
}

export function CardOrbitStage({
  phase,
  selectedId,
  onOrbitReady,
  onSelectComplete,
  onRevealComplete,
}: CardOrbitStageProps) {
  const angle = useMotionValue(0)
  const energyMv = useMotionValue(0)
  const timeMv = useMotionValue(0)

  const camX = useSpring(0, { stiffness: 36, damping: 20, mass: 1.1 })
  const camY = useSpring(0, { stiffness: 36, damping: 20, mass: 1.1 })
  const camScale = useSpring(1, { stiffness: 48, damping: 22, mass: 1 })

  const speed = useRef(0)
  const raf = useRef(0)
  const selectFired = useRef(false)
  const revealFired = useRef(false)
  const runSeed = useRef(Math.floor(Math.random() * 800) + 1)

  const profiles = useMemo(
    () => createProfiles(CARDS.length, runSeed.current),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const selectedCard = CARDS.find((c) => c.id === selectedId) ?? null
  const heroIndex = selectedId ? CARDS.findIndex((c) => c.id === selectedId) : null

  const showOrbitCards =
    phase === 'enter' || phase === 'orbit' || phase === 'select'
  const showHero =
    phase === 'select' || phase === 'reveal' || phase === 'holographic'
  const shuffling = phase === 'enter' || phase === 'orbit'

  useEffect(() => {
    if (phase !== 'enter') return
    const t = window.setTimeout(onOrbitReady, SHUFFLE_TIMING.prepareMs)
    return () => window.clearTimeout(t)
  }, [onOrbitReady, phase])

  useEffect(() => {
    if (phase !== 'orbit' && phase !== 'select') return

    let last = performance.now()
    let elapsed = 0
    selectFired.current = false
    if (phase === 'orbit') speed.current = 0

    const tick = (now: number) => {
      const frameMs = Math.min(32, Math.max(0, now - last))
      const dt = frameMs / 16.67
      const dtSec = frameMs / 1000
      last = now

      if (phase === 'orbit') {
        elapsed += frameMs
        const energy = spinEnergy(elapsed)
        energyMv.set(energy)
        timeMv.set(elapsed / 1000)
        speed.current = ORBIT.cruiseSpeed * energy

        // Barely-there camera — pack stays the focus
        const t = elapsed / 1000
        camX.set(Math.sin(t * 0.45) * 3.5 * energy)
        camY.set(Math.cos(t * 0.35) * 2.2 * energy)
        camScale.set(1 + energy * 0.012)
      }

      if (phase === 'select') {
        speed.current *= Math.pow(SHUFFLE_TIMING.coastDecay, dt)
        if (speed.current < 0.01) speed.current = 0
        energyMv.set(energyMv.get() * 0.97)
        timeMv.set(timeMv.get() + dtSec * 0.4)
      }

      if (speed.current > 0) {
        angle.set(angle.get() + speed.current * dt * 0.065)
      }

      if (phase === 'select' && speed.current === 0 && !selectFired.current) {
        selectFired.current = true
        window.setTimeout(onSelectComplete, 10)
      }

      raf.current = requestAnimationFrame(tick)
    }

    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [angle, camScale, camX, camY, energyMv, onSelectComplete, phase, timeMv])

  useEffect(() => {
    if (phase !== 'reveal' || revealFired.current) return
    revealFired.current = true
    const t = window.setTimeout(onRevealComplete, 650)
    return () => window.clearTimeout(t)
  }, [onRevealComplete, phase])

  const theme = selectedCard?.accent ?? '#d21b1c'
  const themeSecondary = selectedCard?.accentSecondary ?? theme

  return (
    <div className="absolute inset-0 z-30 overflow-hidden">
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

      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 z-[1] -translate-x-1/2 -translate-y-1/2"
        style={{
          width: 'max(180vmax, 160vh)',
          height: 'max(180vmax, 160vh)',
        }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{
          opacity: showOrbitCards || showHero ? 1 : 0,
          scale: phase === 'holographic' ? 1.05 : 1,
        }}
        transition={appleSpring.gentle}
      >
        <motion.div
          className="relative h-full w-full"
          animate={{ rotate: showOrbitCards || showHero ? 360 : 0 }}
          transition={{
            rotate: {
              duration: phase === 'holographic' ? 48 : 40,
              ease: 'linear',
              repeat: Infinity,
            },
          }}
        >
          <div
            className="absolute inset-[-4%] rounded-full blur-2xl transition-[background] duration-700"
            style={{
              background: `radial-gradient(circle, ${theme}33 0%, transparent 62%)`,
              opacity: phase === 'holographic' ? 0.35 : shuffling ? 0.3 : 0.4,
            }}
          />
          <div
            className="absolute inset-0 transition-[background,opacity] duration-700"
            style={{
              background: `linear-gradient(180deg, ${theme} 0%, ${themeSecondary} 50%, ${theme} 100%)`,
              opacity: phase === 'holographic' ? 0.5 : shuffling ? 0.38 : 0.55,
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
      </motion.div>

      {/* Circular pack around shared center */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          perspective: 1500,
          perspectiveOrigin: '50% 46%',
          x: camX,
          y: camY,
          scale: camScale,
        }}
      >
        {showOrbitCards &&
          CARDS.map((card, i) => {
            if (selectedId === card.id && phase === 'select') return null
            return (
              <OrbitCard
                key={card.id}
                card={card}
                profile={profiles[i]}
                angle={angle}
                energyMv={energyMv}
                timeMv={timeMv}
                phase={phase}
                heroIndex={heroIndex}
              />
            )
          })}
      </motion.div>

      <AnimatePresence mode="sync">
        {showHero && selectedCard && (
          <HeroReveal key={selectedCard.id} card={selectedCard} phase={phase} />
        )}
      </AnimatePresence>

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
}: {
  card: SpiderCard
  phase: ExperiencePhase
}) {
  const isSelect = phase === 'select'
  const isReveal = phase === 'reveal'
  const isHolo = phase === 'holographic'

  return (
    <motion.div
      className={`absolute inset-x-0 z-40 flex min-h-0 items-center justify-center px-3 ${
        isHolo ? 'py-2' : 'py-1'
      }`}
      initial={{ opacity: 0, top: 0, bottom: 0 }}
      animate={{
        opacity: 1,
        top: isHolo ? 'var(--showcase-header)' : 0,
        bottom: isHolo ? 'var(--showcase-footer)' : 0,
      }}
      transition={{
        opacity: { duration: 0.25, ease: appleEase, type: 'tween' },
        top: { duration: 0.65, ease: appleEase, type: 'tween' },
        bottom: { duration: 0.65, ease: appleEase, type: 'tween' },
      }}
      style={{ perspective: 1600 }}
    >
      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={{
          opacity: isSelect ? 0.2 : isReveal ? 0.4 : 0.12,
          background:
            'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,0.55) 85%)',
        }}
        transition={{ duration: 0.4, ease: appleEase, type: 'tween' }}
      />

      <motion.div
        className="relative flex h-full max-h-full min-h-0 w-full items-center justify-center"
        style={{ transformStyle: 'preserve-3d', containerType: 'size' }}
        initial={{
          scale: 0.55,
          y: 48,
          rotateY: -22,
          rotateX: 8,
          opacity: 0,
          filter: 'blur(8px)',
        }}
        animate={
          isSelect
            ? {
                scale: 0.92,
                y: 10,
                rotateY: -8,
                rotateX: 4,
                opacity: 1,
                filter: 'blur(0px)',
              }
            : isReveal
              ? {
                  scale: [0.95, 1.35, 1.05],
                  y: [10, -12, 0],
                  rotateY: [-8, 6, 0],
                  rotateX: [4, -2, 0],
                  opacity: 1,
                  filter: 'blur(0px)',
                }
              : {
                  scale: 1,
                  y: 0,
                  rotateY: 0,
                  rotateX: 0,
                  opacity: 1,
                  filter: 'blur(0px)',
                }
        }
        transition={
          isReveal
            ? {
                type: 'tween',
                duration: 0.65,
                times: [0, 0.42, 1],
                ease: [0.16, 1, 0.3, 1],
              }
            : {
                ...appleSpring.settle,
                opacity: { duration: 0.3, ease: appleEase, type: 'tween' },
                filter: { duration: 0.35, ease: appleEase, type: 'tween' },
              }
        }
      >
        {!isHolo && (
          <motion.div
            className="absolute -inset-14 rounded-[48px] blur-3xl"
            style={{ background: card.accent }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: isSelect ? 0.22 : 0.4,
              scale: isReveal ? 1.1 : 1,
            }}
            transition={{ duration: 0.4, ease: appleEase, type: 'tween' }}
          />
        )}

        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: `conic-gradient(from 0deg, transparent, ${card.accent}88, transparent 40%, ${card.accent}55, transparent 70%)`,
            maskImage:
              'radial-gradient(circle, transparent 58%, #000 62%, #000 68%, transparent 72%)',
            WebkitMaskImage:
              'radial-gradient(circle, transparent 58%, #000 62%, #000 68%, transparent 72%)',
          }}
          initial={{ opacity: 0, rotate: 0, scale: 0.7 }}
          animate={{
            opacity: isSelect ? 0.4 : isReveal ? 0.7 : 0,
            rotate: isReveal ? 220 : isSelect ? 40 : 0,
            scale: isReveal ? 1.15 : 1,
          }}
          transition={
            isReveal
              ? { duration: 0.65, ease: appleEase, type: 'tween' }
              : appleSpring.soft
          }
        />

        <div
          className={`showcase-card relative shrink-0 rounded-[18px] ${
            isHolo ? 'overflow-visible' : 'overflow-hidden'
          }`}
          style={
            isHolo
              ? {
                  width: 'min(72vw, calc(100cqh * 292 / 439), 280px)',
                  height: 'auto',
                  maxHeight: '100%',
                  aspectRatio: '292 / 439',
                  transition: 'width 0.65s cubic-bezier(0.32, 0.72, 0, 1)',
                }
              : {
                  width: 292 * 1.02,
                  height: 'auto',
                  aspectRatio: '292 / 439',
                  boxShadow: `0 32px 70px rgba(0,0,0,0.55), 0 0 60px ${card.accent}88`,
                  transition: 'width 0.65s cubic-bezier(0.32, 0.72, 0, 1)',
                }
          }
        >
          <motion.div
            className="absolute inset-0 overflow-hidden rounded-[18px]"
            animate={{ opacity: isHolo ? 0 : 1 }}
            transition={{ duration: 0.4, ease: appleEase, type: 'tween' }}
          >
            <Image
              src={card.src}
              alt={card.name}
              fill
              className="object-cover"
              sizes="320px"
              priority
              draggable={false}
            />
            <AnimatePresence>
              {isReveal && (
                <motion.div
                  className="pointer-events-none absolute inset-0"
                  initial={{ x: '-120%', opacity: 0 }}
                  animate={{ x: '120%', opacity: [0, 0.75, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: appleEase, type: 'tween' }}
                  style={{
                    background:
                      'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.55) 48%, rgba(180,220,255,0.35) 52%, transparent 70%)',
                    mixBlendMode: 'screen',
                  }}
                />
              )}
            </AnimatePresence>
          </motion.div>

          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHolo ? 1 : 0 }}
            transition={{ duration: 0.4, ease: appleEase, type: 'tween' }}
            style={{ pointerEvents: isHolo ? 'auto' : 'none' }}
          >
            <HolographicCard card={card} interactive={isHolo} fillParent />
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}

type OrbitCardProps = {
  card: SpiderCard
  profile: CardMotionProfile
  angle: MotionValue<number>
  energyMv: MotionValue<number>
  timeMv: MotionValue<number>
  phase: ExperiencePhase
  heroIndex: number | null
}

function OrbitCard({
  card,
  profile,
  angle,
  energyMv,
  timeMv,
  phase,
  heroIndex,
}: OrbitCardProps) {
  const startPose = useMemo(() => seedDeckStart(profile), [profile])

  const x = useMotionValue(startPose.x)
  const y = useMotionValue(startPose.y)
  const z = useMotionValue(startPose.z)
  const rotateX = useMotionValue(startPose.rotateX)
  const rotateY = useMotionValue(startPose.rotateY)
  const rotateZ = useMotionValue(startPose.rotateZ)
  const scale = useMotionValue(startPose.scale)
  const opacity = useMotionValue(startPose.opacity)
  const blurAmt = useMotionValue(0)
  const sheenX = useMotionValue(45)
  const shadowY = useMotionValue(16)
  const shadowBlur = useMotionValue(24)
  const shadowAlpha = useMotionValue(0.4)
  const sortZ = useMotionValue(200 + startPose.z)

  const filter = useMotionTemplate`blur(${blurAmt}px)`
  const shadow = useMotionTemplate`0 ${shadowY}px ${shadowBlur}px rgba(0,0,0,${shadowAlpha})`
  const sheen = useMotionTemplate`linear-gradient(118deg, transparent 34%, rgba(255,255,255,0.2) ${sheenX}%, transparent 68%)`
  const contactBlur = useMotionTemplate`blur(${shadowBlur}px)`

  const state = useRef({
    x: startPose.x,
    y: startPose.y,
    z: startPose.z,
    rx: startPose.rotateX,
    ry: startPose.rotateY,
    rz: startPose.rotateZ,
    s: startPose.scale,
    vx: 0,
    vy: 0,
    vz: 0,
    vrx: 0,
    vry: 0,
    vrz: 0,
    vs: 0,
    last: performance.now(),
  })

  const follow = (
    pose: ReturnType<typeof evaluateOrbitPose>,
    stiff: number,
    damp: number,
  ) => {
    const st = state.current
    const now = performance.now()
    const dt = Math.min(0.033, (now - st.last) / 1000)
    st.last = now

    const step = (
      key: 'x' | 'y' | 'z',
      vKey: 'vx' | 'vy' | 'vz',
      target: number,
    ) => {
      const r = springStep(st[key], st[vKey], target, dt, stiff, damp)
      st[key] = r.pos
      st[vKey] = r.vel
    }

    step('x', 'vx', pose.x)
    step('y', 'vy', pose.y)
    step('z', 'vz', pose.z)

    let r = springStep(st.rx, st.vrx, pose.rotateX, dt, stiff * 0.9, damp)
    st.rx = r.pos
    st.vrx = r.vel
    r = springStep(st.ry, st.vry, pose.rotateY, dt, stiff * 0.9, damp)
    st.ry = r.pos
    st.vry = r.vel
    r = springStep(st.rz, st.vrz, pose.rotateZ, dt, stiff * 0.95, damp)
    st.rz = r.pos
    st.vrz = r.vel
    r = springStep(st.s, st.vs, pose.scale, dt, stiff, damp)
    st.s = r.pos
    st.vs = r.vel

    x.jump(st.x)
    y.jump(st.y)
    z.jump(st.z)
    rotateX.jump(st.rx)
    rotateY.jump(st.ry)
    rotateZ.jump(st.rz)
    scale.jump(st.s)
    opacity.jump(pose.opacity)
    blurAmt.jump(pose.blur)
    // Paint order tracks camera depth so large/near cards stay in front
    sortZ.jump(Math.round(200 + st.z))

    sheenX.jump(48 + st.ry * 0.4)
    const depth = Math.max(-1, Math.min(1, st.z / 140))
    shadowY.jump(12 + (1 - depth) * 14)
    shadowBlur.jump(18 + (1 - depth) * 16)
    shadowAlpha.jump(0.32 + (1 - depth) * 0.2)
  }

  // Enter: compact deck → hold → wake into orbital ring (shuffle itself unchanged)
  useEffect(() => {
    if (phase !== 'enter') return

    const deck = evaluateDeckPose(profile)
    const ring = evaluateOrbitPose(profile, 0, 0.08, 0)
    let alive = true
    let raf = 0
    const start = performance.now()
    const { stackHoldMs, wakeMs, prepareMs } = SHUFFLE_TIMING

    // Fade in quickly onto the stacked deck
    opacity.set(1)

    const tick = (now: number) => {
      if (!alive) return
      const elapsed = now - start

      if (elapsed < stackHoldMs) {
        // Settle into compact magical deck
        follow(deck, 48, 14)
      } else if (elapsed < stackHoldMs + wakeMs) {
        // Wake up — spread from stack into ring slots
        const t = (elapsed - stackHoldMs) / wakeMs
        const ease = t * t * t * (t * (t * 6 - 15) + 10)
        const blended = {
          x: deck.x + (ring.x - deck.x) * ease,
          y: deck.y + (ring.y - deck.y) * ease,
          z: deck.z + (ring.z - deck.z) * ease,
          rotateX: deck.rotateX + (ring.rotateX - deck.rotateX) * ease,
          rotateY: deck.rotateY + (ring.rotateY - deck.rotateY) * ease,
          rotateZ: deck.rotateZ + (ring.rotateZ - deck.rotateZ) * ease,
          scale: deck.scale + (ring.scale - deck.scale) * ease,
          opacity: 1,
          blur: 0,
        }
        // Slightly softer spring so wake feels thrown, not snapped
        follow(blended, 40 + ease * 12, 11)
      } else {
        follow(ring, 46, 12)
      }

      if (elapsed < prepareMs + 80) {
        raf = requestAnimationFrame(tick)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, profile])

  // Orbit / select: follow the circular pack
  useEffect(() => {
    if (phase !== 'orbit' && phase !== 'select') return
    opacity.set(1)

    const stiff = phase === 'select' ? 68 : 62
    const damp = phase === 'select' ? 14.5 : 12.5
    const dimOthers = phase === 'select' && heroIndex != null && profile.index !== heroIndex

    const apply = () => {
      let pose = evaluateOrbitPose(profile, angle.get(), energyMv.get(), timeMv.get())
      if (dimOthers) {
        pose = {
          ...pose,
          x: pose.x * 1.15,
          y: pose.y * 1.08,
          z: pose.z - 90,
          scale: pose.scale * 0.78,
          opacity: 1,
          blur: 0,
        }
      }
      follow(pose, stiff, damp)
    }

    apply()
    const unsubA = angle.on('change', apply)
    const unsubE = energyMv.on('change', apply)
    return () => {
      unsubA()
      unsubE()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [angle, energyMv, heroIndex, phase, profile, timeMv])

  useEffect(() => {
    if (phase !== 'reveal' && phase !== 'holographic') return
    opacity.set(0)
    blurAmt.set(8)
  }, [blurAmt, opacity, phase])

  return (
    <motion.div
      className="absolute will-change-transform"
      style={{
        width: CARD_W,
        height: CARD_H,
        x,
        y,
        z,
        rotateX,
        rotateY,
        rotateZ,
        scale,
        opacity,
        filter,
        transformStyle: 'preserve-3d',
        transformPerspective: 1400,
        zIndex: sortZ,
      }}
    >
      <motion.div
        className="pointer-events-none absolute left-1/2 top-[94%] h-[16%] w-[72%] -translate-x-1/2 rounded-[50%] bg-black"
        style={{ filter: contactBlur, opacity: shadowAlpha, y: 2 }}
        aria-hidden
      />

      <motion.div
        className="relative h-full w-full overflow-hidden rounded-[10px]"
        style={{ boxShadow: shadow }}
      >
        <Image
          src={card.src}
          alt={card.name}
          fill
          className="object-cover"
          sizes="140px"
          draggable={false}
        />
        <motion.div
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{ background: sheen, opacity: 0.4 }}
        />
      </motion.div>
    </motion.div>
  )
}
