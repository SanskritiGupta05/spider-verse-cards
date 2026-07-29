/** Apple / iOS–like spring presets */
export const appleSpring = {
  soft: { type: 'spring' as const, stiffness: 140, damping: 22, mass: 0.9 },
  settle: { type: 'spring' as const, stiffness: 170, damping: 26, mass: 0.85 },
  snappy: { type: 'spring' as const, stiffness: 260, damping: 28, mass: 0.8 },
  gentle: { type: 'spring' as const, stiffness: 120, damping: 24, mass: 1 },
}

/** Smooth deceleration curve (iOS sheet / modal feel) */
export const appleEase = [0.32, 0.72, 0, 1] as const
