/**
 * Circular pack shuffle — cards orbit a shared center like a magical deck.
 * Tunable constants for pacing, depth, and “breathing” radius.
 */

export const SHUFFLE_TIMING = {
  /** Compact deck held before wake-up */
  stackHoldMs: 280,
  /** Stack → ring wake transition */
  wakeMs: 620,
  /** Total enter before spin (= hold + wake) */
  prepareMs: 900,
  /** Full cinematic orbit duration (unchanged — more revs at higher speed) */
  orbitDurationMs: 5800,
  /** Snappier accelerate into the shuffle */
  rampMs: 620,
  /** Start slowdown after ~1+ full revolutions */
  slowAfter: 0.55,
  /** Soft coast after select begins */
  coastDecay: 0.94,
} as const

export const CARD_W = 118
export const CARD_H = 177

/** Shared orbit — wide ellipse, +12% room to weave */
export const ORBIT = {
  /** Horizontal major axis (+12%) */
  radiusX: 224,
  /** Vertical squash (+12%) */
  radiusY: 29,
  /**
   * Depth swing — large enough that cards can trade front/back,
   * while lane bias keeps larger cards usually dominant.
   */
  depthZ: 78,
  /** Lane bias (tighter than before so orbits can cross) */
  laneZ: [42, 0, -38] as const,
  /** Scale bias — near cards stay visually dominant even when weaving */
  laneScale: [
    { back: 0.84, front: 1.04 },
    { back: 0.72, front: 0.92 },
    { back: 0.6, front: 0.78 },
  ] as const,
  /** Gentle face-camera tilts + banking (deg) */
  tiltY: 18,
  tiltX: 7,
  tiltZ: 8,
  /** Breath: pack spreads then regroups along the ellipse */
  breathAmp: 0.13,
  breathHz: 0.52,
  /** +28% orbital velocity — same duration, more energetic travel */
  cruiseSpeed: 0.74,
} as const

export type CardMotionProfile = {
  index: number
  total: number
  /** Slot on the ring (radians) */
  slot: number
  /** 0 = front of opening stack … total-1 = back */
  stackRank: number
  /** 0 near (large) · 1 mid · 2 far (small) */
  depthLane: 0 | 1 | 2
  /** Tiny unique offsets so motion isn’t perfectly synced */
  speedJitter: number
  radiusJitter: number
  wobblePhase: number
  delayMs: number
}

export type CardPose = {
  x: number
  y: number
  z: number
  rotateX: number
  rotateY: number
  rotateZ: number
  scale: number
  opacity: number
  blur: number
}

function hash(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Intentional front→back order for the opening deck (not card-id order).
 * Front reads as primary; others are partial peeks.
 */
function stackRanks(total: number, runSeed: number): number[] {
  // Stable-ish shuffle of ranks so the “hero of the stack” varies by run
  const ranks = Array.from({ length: total }, (_, i) => i)
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(hash(i, runSeed + 41) * (i + 1))
    ;[ranks[i], ranks[j]] = [ranks[j], ranks[i]]
  }
  // ranks[cardIndex] = depth rank — remap so value is rank for that index
  const byIndex = Array(total).fill(0)
  ranks.forEach((cardIndex, rank) => {
    byIndex[cardIndex] = rank
  })
  return byIndex
}

export function createProfiles(total: number, runSeed = 1): CardMotionProfile[] {
  const ranks = stackRanks(total, runSeed)
  // Depth lanes: ~3 near, 2 mid, rest far — interleaved around the ring
  const lanePattern: Array<0 | 1 | 2> = [0, 1, 2, 0, 1, 2, 0]
  return Array.from({ length: total }, (_, i) => ({
    index: i,
    total,
    slot: (i / total) * Math.PI * 2,
    stackRank: ranks[i],
    depthLane: lanePattern[i % lanePattern.length],
    // Slight speed variance so cards gradually trade places on the ellipse
    speedJitter: 0.94 + hash(i, runSeed) * 0.12,
    radiusJitter: 0.95 + hash(i, runSeed + 7) * 0.1,
    wobblePhase: hash(i, runSeed + 13) * Math.PI * 2,
    delayMs: hash(i, runSeed + 19) * 90,
  }))
}

/**
 * Compact magical deck — one primary face, a few peeks, rest tucked behind.
 * Tight center composition (not a wide fan).
 */
export function evaluateDeckPose(profile: CardMotionProfile): CardPose {
  const rank = profile.stackRank

  // Primary front card
  if (rank === 0) {
    return {
      x: 0,
      y: 4,
      z: 48,
      rotateX: 2,
      rotateY: -5,
      rotateZ: -2.5,
      scale: 0.9,
      opacity: 1,
      blur: 0,
    }
  }

  // Secondary peeks (2–3 cards) — intentional offsets, still in the pack
  if (rank <= 3) {
    const peeks = [
      { x: -20, y: 8, z: 18, rotateY: 16, rotateZ: -9, rotateX: 3, scale: 0.86 },
      { x: 22, y: -2, z: 12, rotateY: -18, rotateZ: 11, rotateX: 1, scale: 0.85 },
      { x: -6, y: -14, z: 2, rotateY: 8, rotateZ: -5, rotateX: 6, scale: 0.83 },
    ]
    const p = peeks[rank - 1]
    return { ...p, opacity: 1, blur: 0 }
  }

  // Remaining — subtle behind, only edges/corners read
  const back = rank - 4
  const side = back % 2 === 0 ? -1 : 1
  return {
    x: side * (6 + back * 3),
    y: (back % 3) * 3 - 4,
    z: -28 - back * 22,
    rotateX: 4 + back * 2,
    rotateY: side * (22 + back * 6),
    rotateZ: side * (4 + back),
    scale: 0.78 - back * 0.02,
    opacity: 1,
    blur: 0,
  }
}

/** First paint sits on the compact deck (no wide scatter flash) */
export function seedDeckStart(profile: CardMotionProfile): CardPose {
  return evaluateDeckPose(profile)
}

/**
 * Speed envelope: accelerate → cruise → gradual last-orbit slowdown.
 */
export function spinEnergy(elapsedMs: number): number {
  const { rampMs, orbitDurationMs, slowAfter } = SHUFFLE_TIMING
  if (elapsedMs < rampMs) {
    const t = elapsedMs / rampMs
    // Slightly punchier ease-in (still smooth, not linear)
    const ease = t * t * (3 - 2 * t)
    return ease * ease * (3 - 2 * ease)
  }
  const coastStart = orbitDurationMs * slowAfter
  if (elapsedMs < coastStart) return 1
  const t = Math.min(1, (elapsedMs - coastStart) / (orbitDurationMs - coastStart))
  // Preserve premium gradual slowdown into reveal
  const ease = t * t * t * (t * (t * 6 - 15) + 10)
  return 1 - ease * 0.78
}

/**
 * Elliptical pack pose — cards weave & trade depth while larger ones stay dominant.
 */
export function evaluateOrbitPose(
  profile: CardMotionProfile,
  angle: number,
  energy: number,
  tSec: number,
): CardPose {
  const { radiusX, radiusY, depthZ, laneZ, laneScale, tiltY, tiltX, tiltZ, breathAmp, breathHz } =
    ORBIT

  // Pack breathes along the ellipse — still one flock
  const breath = 1 + Math.sin(tSec * Math.PI * 2 * breathHz) * breathAmp * (0.35 + energy * 0.65)
  const rx = radiusX * profile.radiusJitter * breath
  const rz = depthZ * profile.radiusJitter
  const ry = radiusY * profile.radiusJitter * (0.92 + breath * 0.08)

  const theta = profile.slot + angle * profile.speedJitter
  const cosT = Math.cos(theta)
  const sinT = Math.sin(theta)

  // Secondary motion — scales with energy so it stays natural at higher speed
  const wobble =
    Math.sin(tSec * (2.4 + energy * 0.8) + profile.wobblePhase) * 3.4 * energy +
    Math.sin(tSec * (3.7 + energy * 0.6) + profile.wobblePhase * 1.7) * 1.7 * energy

  // Slow depth weave so cards exchange front/back without chaos
  const weave = Math.sin(tSec * (0.85 + energy * 0.25) + profile.wobblePhase * 1.3) * 30 * energy

  // Parametric ellipse in XZ; Y is a flat squash of the same phase
  const x = cosT * rx + wobble * 0.4
  const y = sinT * ry + Math.sin(theta * 2 + profile.wobblePhase) * 2.8 * energy
  const z = laneZ[profile.depthLane] + sinT * rz + weave

  // Banking into the turn + tiny independent tilt drift
  const bank = cosT * energy
  const rotateY =
    bank * -tiltY * (0.55 + energy * 0.45) +
    Math.sin(tSec * 1.9 + profile.wobblePhase) * 2.2 * energy
  const rotateX =
    sinT * tiltX * 0.7 +
    Math.sin(tSec * 1.6 + profile.wobblePhase) * 2.4 * energy +
    bank * 1.5
  const rotateZ =
    cosT * tiltZ * 0.75 +
    wobble * 0.2 +
    Math.sin(tSec * 2.1 + profile.wobblePhase * 0.8) * 1.8 * energy

  // Scale: lane bias keeps larger cards dominant; local depth still responds
  const depth01 = (sinT + 1) * 0.5
  const ls = laneScale[profile.depthLane]
  const weaveNudge = Math.max(-0.04, Math.min(0.04, weave / 700))
  const finalScale = ls.back + (ls.front - ls.back) * depth01 + weaveNudge

  const opacity = z < -110 ? 0.94 : 1
  const blur = energy > 0.85 && Math.abs(cosT) > 0.72 ? 0.6 : 0

  return {
    x,
    y,
    z,
    rotateX,
    rotateY,
    rotateZ,
    scale: finalScale,
    opacity,
    blur,
  }
}

/** Soft critically-damped follow — inertia without mush */
export function springStep(
  pos: number,
  vel: number,
  target: number,
  dt: number,
  stiffness = 52,
  damping = 12.5,
): { pos: number; vel: number } {
  const acc = (target - pos) * stiffness - vel * damping
  const nextVel = vel + acc * dt
  return { pos: pos + nextVel * dt, vel: nextVel }
}
