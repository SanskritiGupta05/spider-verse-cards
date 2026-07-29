'use client'

import { toPng } from 'html-to-image'
import { motion } from 'framer-motion'
import { useCallback, useRef, useState } from 'react'
import type { SpiderCard } from '@/data/cards'
import { HolographicCard } from './HolographicCard'

type ShareCardProps = {
  card: SpiderCard
}

export function ShareCard({ card }: ShareCardProps) {
  const captureRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)

  const share = useCallback(async () => {
    if (!captureRef.current || busy) return
    setBusy(true)
    try {
      const dataUrl = await toPng(captureRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#060101',
      })

      const blob = await (await fetch(dataUrl)).blob()
      const file = new File([blob], `${card.id}-spider-verse.png`, {
        type: 'image/png',
      })

      // Prefer Capacitor native share on iOS; fall back to Web Share / download
      try {
        const { Capacitor } = await import('@capacitor/core')
        if (Capacitor.isNativePlatform()) {
          const { Share } = await import('@capacitor/share')
          await Share.share({
            title: `${card.name} — Spider-Verse`,
            text: `"${card.quote}" — ${card.name}`,
            url: dataUrl,
            dialogTitle: 'Share your Spider-Verse card',
          })
          return
        }
      } catch {
        // Capacitor not available — use web path
      }

      // WKWebView / Safari: Web Share with files works on iOS
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${card.name} — Spider-Verse`,
          text: `"${card.quote}" — ${card.name}`,
        })
      } else {
        try {
          const { Capacitor } = await import('@capacitor/core')
          if (Capacitor.isNativePlatform()) {
            const { Share } = await import('@capacitor/share')
            await Share.share({
              title: `${card.name} — Spider-Verse`,
              text: `"${card.quote}" — ${card.name}`,
              dialogTitle: 'Share your Spider-Verse card',
            })
            return
          }
        } catch {
          // Capacitor not available
        }
        const link = document.createElement('a')
        link.download = `${card.id}-spider-verse.png`
        link.href = dataUrl
        link.click()
      }
    } catch {
      // user cancelled share sheet — ignore
    } finally {
      setBusy(false)
    }
  }, [busy, card])

  return (
    <div className="relative">
      {/* Offscreen capture frame for Instagram story ratio */}
      <div className="pointer-events-none fixed -left-[9999px] top-0" aria-hidden>
        <div
          ref={captureRef}
          className="relative flex h-[1920px] w-[1080px] flex-col items-center justify-center overflow-hidden bg-[#060101]"
        >
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 60% 40% at 50% 40%, ${card.accent}44, transparent 60%),
                radial-gradient(ellipse 80% 60% at 50% 100%, #d21b1c33, transparent 50%),
                #060101
              `,
            }}
          />
          <p className="relative mb-8 font-[family-name:var(--font-saira)] text-[28px] font-semibold uppercase tracking-[8px] text-white/70">
            {card.rarity}
          </p>
          <div className="relative scale-[2.2]">
            <HolographicCard card={card} interactive={false} />
          </div>
          <h2 className="font-saira relative mt-16 text-[64px] font-semibold uppercase tracking-[4px] text-white">
            {card.name}
          </h2>
          <p className="font-saira relative mt-3 text-[28px] uppercase tracking-[3px] text-white/60">
            {card.subtitle}
          </p>
          <p className="font-saira relative mt-10 max-w-[820px] px-16 text-center text-[30px] leading-[1.4] italic tracking-[0.02em] text-white/80">
            “{card.quote}”
          </p>
          <p className="font-saira relative mt-10 text-[22px] tracking-[4px] text-white/45">
            {card.number} · {card.earth}
          </p>
        </div>
      </div>

      <motion.button
        type="button"
        onClick={share}
        disabled={busy}
        className="font-saira relative overflow-hidden rounded-full border border-white/20 bg-white/10 px-7 py-2.5 text-[14px] font-semibold uppercase tracking-[2px] text-white backdrop-blur-md"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, type: 'spring', stiffness: 160, damping: 18 }}
      >
        <span
          className="absolute inset-0 opacity-40"
          style={{
            background: `linear-gradient(90deg, transparent, ${card.accent}88, transparent)`,
          }}
        />
        <span className="relative">{busy ? 'Preparing…' : 'Share Card'}</span>
      </motion.button>
    </div>
  )
}
