'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import Image from 'next/image'
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { RevealButton } from './RevealButton'

/** Matches PhoneFrame canvas — one artboard size everywhere */
const FRAME_W = 390
const FRAME_H = 844

type LandingStageProps = {
  onReveal: () => void
  exiting: boolean
  /** Ease back in when returning from a reveal */
  fadeIn?: boolean
}

export function LandingStage({ onReveal, exiting, fadeIn = false }: LandingStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [inPhoneStage, setInPhoneStage] = useState(false)
  const pointerX = useMotionValue(0)
  const swayX = useSpring(pointerX, { stiffness: 40, damping: 12, mass: 0.6 })
  const spiderRotate = useTransform(swayX, [-40, 40], [-7, 7])
  const spiderX = useTransform(swayX, [-40, 40], [-8, 8])
  const threadRotate = useTransform(swayX, [-40, 40], [-2.5, 2.5])

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return

    const inStage = !!el.closest('.phone-screen-stage')
    setInPhoneStage(inStage)

    if (inStage) {
      setScale(1)
      return
    }

    const update = () => {
      const { width, height } = el.getBoundingClientRect()
      if (width <= 0 || height <= 0) return
      // Cover the viewport — no top/bottom letterbox on real phones
      setScale(Math.max(width / FRAME_W, height / FRAME_H))
    }

    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  const onMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      pointerX.set(((e.clientX - rect.left) / rect.width - 0.5) * 80)
    },
    [pointerX],
  )

  return (
    <motion.div
      ref={containerRef}
      className={`absolute inset-0 z-20 overflow-hidden bg-[#060101] ${
        inPhoneStage ? '' : 'flex items-center justify-center'
      }`}
      onPointerMove={onMove}
      initial={{ opacity: fadeIn ? 0 : 1 }}
      animate={exiting ? { opacity: 0, scale: 1.08 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
    >
      <div
        className={`overflow-hidden ${inPhoneStage ? 'relative h-full w-full' : 'relative shrink-0'}`}
        style={
          inPhoneStage
            ? undefined
            : {
                width: FRAME_W,
                height: FRAME_H,
                transform: `scale(${scale})`,
                transformOrigin: 'center center',
              }
        }
      >
        {/* Background texture — Figma 25:250 */}
        <div
          className="pointer-events-none absolute"
          style={{ left: -35, top: -102, width: 463, height: 1000 }}
        >
          <Image
            src="/assets/ui/bg-texture.png"
            alt=""
            fill
            priority
            className="object-cover"
            sizes="463px"
          />
        </div>

        {/* Web thread — Figma 25:252 */}
        <motion.div
          className="absolute origin-top"
          style={{
            left: 193,
            top: 114,
            width: 2,
            height: 170,
            rotate: threadRotate,
            background:
              'linear-gradient(180deg, #ff2a2a 0%, #c81414 55%, transparent 100%)',
            boxShadow: '0 0 6px rgba(255, 30, 30, 0.7)',
          }}
        />

        {/* Spider — Figma 25:247 */}
        <motion.div
          className="absolute overflow-hidden"
          style={{
            left: 110,
            top: 183,
            width: 165,
            height: 221,
            x: spiderX,
            rotate: spiderRotate,
          }}
          animate={
            exiting
              ? { y: 240, scale: 0.88, opacity: 0.35 }
              : { y: [0, 5, 0], scale: [1, 1.025, 1] }
          }
          transition={
            exiting
              ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
              : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <div className="absolute left-1/2 top-[78%] h-8 w-20 -translate-x-1/2 rounded-full bg-black/50 blur-lg" />
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <Image
              src="/assets/ui/spider.png"
              alt="Hanging spider"
              width={165}
              height={221}
              priority
              className="absolute max-w-none drop-shadow-[0_10px_20px_rgba(210,27,28,0.4)]"
              style={{
                width: '147.33%',
                height: '150.38%',
                left: '-23.94%',
                top: '-34.59%',
              }}
            />
          </div>
        </motion.div>

        {/* Title block — Figma 27:362 */}
        <div
          className="absolute flex flex-col items-center text-center"
          style={{ left: 47, top: 439, width: 299, height: 137 }}
        >
          <h1
            className="font-saira w-full font-semibold uppercase"
            style={{
              fontSize: 36,
              lineHeight: 1.2,
              letterSpacing: '3.96px',
              backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #d21b1c 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              filter:
                'drop-shadow(0px 4px 4px rgba(0,0,0,0.9)) drop-shadow(0px 4px 4px rgba(255,0,0,0.33))',
            }}
          >
            <span className="block whitespace-nowrap">THE SPIDER-VERSE</span>
            <span className="block whitespace-nowrap">CHOOSES YOU!!</span>
          </h1>
          <p
            className="font-saira mt-auto w-full uppercase"
            style={{
              fontSize: 20,
              lineHeight: 1.2,
              letterSpacing: '1.6px',
              backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #d21b1c 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            One universe. One destiny.
          </p>
        </div>

        {/* Tap cue + neon CTA */}
        <div
          className="absolute z-20 flex w-full flex-col items-center"
          style={{ left: 0, top: 600 }}
        >
          <motion.div
            className="pointer-events-none mb-1"
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Image
              src="/assets/ui/tap-to.png"
              alt="Tap to"
              width={130}
              height={66}
              priority
              className="h-auto w-[130px] object-contain mix-blend-screen"
            />
          </motion.div>
          <RevealButton onClick={onReveal} />
        </div>
      </div>
    </motion.div>
  )
}
