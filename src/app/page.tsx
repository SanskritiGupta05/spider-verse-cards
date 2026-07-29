'use client'

import { CapacitorShell } from '@/components/CapacitorShell'
import { PhoneFrame } from '@/components/PhoneFrame'
import { SpiderVerseExperience } from '@/components/SpiderVerseExperience'

export default function Home() {
  return (
    <>
      <CapacitorShell />
      <PhoneFrame>
        <SpiderVerseExperience />
      </PhoneFrame>
    </>
  )
}
