// Groups a design under a plain colour name, so the catalogue can offer a colour filter without storing
// extra data. It reads the design's accent colour: the one a visitor perceives as "the colour of the card".

export type ColorFamily = { name: string; swatch: string }

const FAMILIES: Record<string, string> = {
  Gold: '#d4af37',
  Pink: '#e48aa5',
  Red: '#be123c',
  Brown: '#9a6b4f',
  Green: '#4f7f5f',
  Blue: '#3b6ea5',
  Purple: '#7b4fa0',
  Neutral: '#a8a29e',
}

function hsl(hex: string): { h: number; s: number; l: number } {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  const l = (max + min) / 2
  if (d === 0) return { h: 0, s: 0, l }

  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: (h * 60 + 360) % 360, s, l }
}

export function colorFamily(hex: string): ColorFamily {
  const { h, s, l } = hsl(hex)
  const name =
    s < 0.12 ? 'Neutral'
    : h >= 300 && h < 340 ? 'Pink'
    : (h >= 340 || h < 15) && l >= 0.6 ? 'Pink'
    : h >= 340 || h < 15 ? 'Red'
    : h < 40 ? (l < 0.5 ? 'Brown' : 'Gold')
    : h < 65 ? 'Gold'
    : h < 165 ? 'Green'
    : h < 260 ? 'Blue'
    : 'Purple'

  return { name, swatch: FAMILIES[name] }
}
