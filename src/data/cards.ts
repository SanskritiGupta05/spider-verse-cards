export type SpiderCard = {
  id: string
  name: string
  subtitle: string
  rarity: string
  earth: string
  number: string
  src: string
  accent: string
  /** Optional second theme color for dual-tone backgrounds */
  accentSecondary?: string
  quote: string
}

export const CARDS: SpiderCard[] = [
  {
    id: 'peter',
    name: 'Peter Parker',
    subtitle: 'The Spider-Man',
    rarity: 'Legendary',
    earth: 'EARTH-616',
    number: '#001',
    src: '/assets/cards/peter.png',
    accent: '#E21B22',
    accentSecondary: '#8B0A0F',
    quote:
      "True strength isn't in the mask you wear—it's in the choices you make.",
  },
  {
    id: 'miles',
    name: 'Miles Morales',
    subtitle: 'The Ultimate Spider-Man',
    rarity: 'Legendary',
    earth: 'EARTH-1610',
    number: '#002',
    src: '/assets/cards/miles.png',
    accent: '#3BC4FF',
    accentSecondary: '#E21B22',
    quote:
      'Your story begins the moment you stop trying to be someone else.',
  },
  {
    id: 'gwen',
    name: 'Spider-Gwen',
    subtitle: 'Gwen Stacy',
    rarity: 'Legendary',
    earth: 'EARTH-65',
    number: '#003',
    src: '/assets/cards/gwen.png',
    accent: '#FF4DB8',
    accentSecondary: '#3DFFF0',
    quote: 'Move with purpose, fight with heart, and never lose yourself.',
  },
  {
    id: 'miguel',
    name: "Miguel O'Hara",
    subtitle: 'The Spider of Tomorrow',
    rarity: 'Legendary',
    earth: 'EARTH-928',
    number: '#004',
    src: '/assets/cards/miguel.png',
    accent: '#1E5CFF',
    accentSecondary: '#E21B22',
    quote: 'The future belongs to those willing to rewrite it.',
  },
  {
    id: 'noir',
    name: 'Spider-Man Noir',
    subtitle: 'The Shadow Web-Slinger',
    rarity: 'Legendary',
    earth: 'EARTH-90214',
    number: '#005',
    src: '/assets/cards/noir.png',
    accent: '#D21B1C',
    accentSecondary: '#4A0A0C',
    quote: 'Hope shines brightest where the shadows run deepest.',
  },
  {
    id: 'punk',
    name: 'Spider-Punk',
    subtitle: 'The Anarchic Web-Slinger',
    rarity: 'Legendary',
    earth: 'EARTH-138',
    number: '#006',
    src: '/assets/cards/punk.png',
    accent: '#C8FF2E',
    accentSecondary: '#FF2A2A',
    quote:
      'Question everything. Especially the rules that were never made for you.',
  },
  {
    id: 'ham',
    name: 'Spider-Ham',
    subtitle: 'Peter Porker',
    rarity: 'Legendary',
    earth: 'EARTH-8311',
    number: '#007',
    src: '/assets/cards/ham.png',
    accent: '#FF5A5A',
    accentSecondary: '#FFD84A',
    quote:
      'A little laughter can save the day just as well as superpowers.',
  },
]

export type ExperiencePhase =
  | 'landing'
  | 'transition'
  | 'enter'
  | 'orbit'
  | 'select'
  | 'reveal'
  | 'holographic'
