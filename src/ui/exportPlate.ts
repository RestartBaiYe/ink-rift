import type { GameState, Locale } from '../core/types'
import { ACTS, ENDING_COPY } from '../data/acts'
import { ENDING_COPY_EN, UNFINISHED_ENDING_COPY, getActText } from '../i18n/actsEn'

const W = 2048
const H = 3072
const PAPER = '#EFE9DD'
const INK = '#0C0E12'
const ZHU = '#8C1D18'

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function vertical(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, gap = 1.35) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let cy = y
  for (const ch of text) {
    ctx.fillText(ch, x, cy)
    cy += size * gap
  }
}

export async function exportSealPlate(state: GameState, locale: Locale = 'zh'): Promise<string> {
  try {
    await Promise.all([
      document.fonts.load("400 16px 'Noto Serif SC'"),
      document.fonts.load("600 16px 'Noto Serif SC'"),
      document.fonts.load("600 16px 'LXGW WenKai'"),
    ])
    await document.fonts.ready
  } catch { /* fallback fonts */ }

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')
  const rand = rng(0x9a17c3)

  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, W, H)

  // Paper fibers & aged ink edge vignette
  for (let i = 0; i < 19000; i++) {
    const x = rand() * W
    const y = rand() * H
    const a = rand() * 0.055
    ctx.fillStyle = rand() > 0.45 ? `rgba(12,14,18,${a})` : `rgba(140,29,24,${a * 0.5})`
    ctx.fillRect(x, y, 1 + rand() * 2.2, 1 + rand() * 1.4)
  }
  const edge = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.72)
  edge.addColorStop(0, 'rgba(12,14,18,0)')
  edge.addColorStop(0.8, 'rgba(12,14,18,0.04)')
  edge.addColorStop(1, 'rgba(12,14,18,0.26)')
  ctx.fillStyle = edge
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(12,14,18,.28)'
  ctx.lineWidth = 2
  ctx.strokeRect(96, 96, W - 192, H - 192)
  ctx.strokeStyle = 'rgba(212,162,82,.55)'
  ctx.lineWidth = 1
  ctx.strokeRect(118, 118, W - 236, H - 236)

  // Calligraphic title
  ctx.fillStyle = INK
  ctx.font = "600 330px 'LXGW WenKai', 'Noto Serif SC', 'Kaiti SC', serif"
  vertical(ctx, '墨隙', W - 330, 420, 330, 0.92)
  ctx.fillStyle = 'rgba(12,14,18,.62)'
  ctx.font = "400 74px 'Noto Serif SC', 'Songti SC', serif"
  vertical(ctx, '結案印譜', W - 610, 360, 74, 1.5)

  ctx.fillStyle = ZHU
  ctx.font = "600 54px 'Noto Serif SC', 'Songti SC', serif"
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(locale === 'en' ? 'INK RIFT · LIVING TYPE' : '墨隙 · 活字改命', 190, 260)
  ctx.fillStyle = 'rgba(12,14,18,.55)'
  ctx.font = "400 32px 'Noto Serif SC', 'Songti SC', serif"
  ctx.fillText(
    locale === 'en' ? 'Five-Act Hanzi Noir · Dual-World Case Seal' : '五幕活字悬疑 · 双界结案',
    190,
    318,
  )

  ctx.fillStyle = 'rgba(12,14,18,.72)'
  ctx.font = "400 42px 'LXGW WenKai', 'Noto Serif SC', serif"
  if (locale === 'en') {
    ctx.fillText('History is gilded in vermilion; truth sinks in ink.', 200, 496)
    ctx.fillText('Alter one character, and both worlds overturn.', 200, 560)
  } else {
    ctx.fillText('史以朱饰，事以墨沉。', 200, 500)
    ctx.fillText('一字既易，两界斯反。', 200, 570)
  }

  // Five Evidence Sheets
  ctx.fillStyle = ZHU
  ctx.font = "600 36px 'Noto Serif SC', serif"
  ctx.fillText(locale === 'en' ? 'FIVE SHEETS OF EVIDENCE' : '物 证 五 纸', 200, 740)
  let y = 810
  const ROMAN = ['I', 'II', 'III', 'IV', 'V']
  const CN = ['一', '二', '三', '四', '五']
  ACTS.forEach((a, i) => {
    const held = state.evidence.includes(a.evidence.id)
    const copy = getActText(a, locale)
    ctx.strokeStyle = 'rgba(12,14,18,.22)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(200, y + 150)
    ctx.lineTo(W - 520, y + 150)
    ctx.stroke()
    ctx.fillStyle = held ? ZHU : 'rgba(12,14,18,.22)'
    ctx.font = "600 96px 'LXGW WenKai', 'Noto Serif SC', serif"
    ctx.fillText(held ? a.evidence.glyph : '未', 210, y + 124)
    ctx.fillStyle = held ? INK : 'rgba(12,14,18,.38)'
    ctx.font = "600 44px 'Noto Serif SC', serif"
    ctx.fillText(held ? copy.evidence.name : locale === 'en' ? 'Unrecorded' : '未录', 360, y + 60)
    ctx.fillStyle = held ? 'rgba(12,14,18,.62)' : 'rgba(12,14,18,.26)'
    ctx.font = "400 28px 'Noto Serif SC', serif"
    wrap(
      ctx,
      held ? copy.evidence.deduction : locale === 'en' ? 'Act not yet cleared.' : '此幕尚未结案。',
      362,
      y + 108,
      W - 960,
      36,
    )
    ctx.fillStyle = 'rgba(140,29,24,.55)'
    ctx.font = "400 26px 'Noto Serif SC', serif"
    ctx.fillText(locale === 'en' ? `Act ${ROMAN[i]}` : `第${CN[i]}幕`, W - 660, y + 60)
    y += 220
  })

  // Ending
  const endingTag = state.ending ?? 'open'
  const copy = state.ending
    ? (locale === 'en' ? ENDING_COPY_EN : ENDING_COPY)[state.ending]
    : UNFINISHED_ENDING_COPY[locale]
  ctx.fillStyle = ZHU
  ctx.font = "600 42px 'Noto Serif SC', serif"
  ctx.fillText(copy.title, 200, 2220)
  ctx.fillStyle = 'rgba(12,14,18,.76)'
  ctx.font = "400 34px 'LXGW WenKai', 'Noto Serif SC', serif"
  wrap(ctx, copy.text, 200, 2290, W - 720, 52)

  ctx.fillStyle = 'rgba(12,14,18,.6)'
  ctx.font = "400 30px 'Noto Serif SC', serif"
  ctx.fillText(
    locale === 'en'
      ? 'Where vermilion meets ink, only a single sheet divides fate-changer and scribe.'
      : '朱墨相覆之处，改命者与执笔者，往往只隔一纸。',
    200,
    2470,
  )

  const d = new Date()
  const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
  const serial = `MOXI-${endingTag.toUpperCase()}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  ctx.fillStyle = 'rgba(12,14,18,.42)'
  ctx.font = "400 26px 'Noto Serif SC', serif"
  ctx.fillText(`${date} · ${serial}`, 500, 2720)
  ctx.fillStyle = 'rgba(12,14,18,.5)'
  ctx.font = "400 24px 'Noto Serif SC', serif"
  ctx.fillText(
    locale === 'en' ? 'Procedurally rendered 2K seal plate (2048 × 3072).' : '印谱以程序落墨，非屏幕截图。',
    500,
    2770,
  )

  // Vermilion Seal
  const sx = 184
  const sy = 2580
  const ss = 220
  ctx.save()
  ctx.translate(sx, sy)
  ctx.rotate(-0.025)
  ctx.fillStyle = 'rgba(140,29,24,.92)'
  ctx.fillRect(0, 0, ss, ss)
  ctx.strokeStyle = 'rgba(239,233,221,.78)'
  ctx.lineWidth = 5
  ctx.strokeRect(12, 12, ss - 24, ss - 24)
  ctx.fillStyle = PAPER
  ctx.font = "600 104px 'LXGW WenKai', 'Noto Serif SC', serif"
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(copy.seal, ss / 2, ss / 2 + 4)
  ctx.restore()

  ctx.strokeStyle = 'rgba(140,29,24,.22)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(200, 2920)
  for (let x = 200; x < W - 160; x += 60) {
    const yy = 2920 + Math.sin(x / 130) * 7 + Math.sin(x / 47) * 3
    ctx.lineTo(x, yy)
  }
  ctx.stroke()

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('export failed')
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = locale === 'en' ? 'ink-rift-seal-plate.png' : '墨隙-结案印谱.png'
  document.body.appendChild(a)
  a.click()
  a.remove()
  return url
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  let line = ''
  let cy = y
  const tokens = text.includes(' ') ? text.split(/(\s+)/) : [...text]
  for (const tk of tokens) {
    if (ctx.measureText(line + tk).width > max && line.trim().length > 0) {
      ctx.fillText(line.trimEnd(), x, cy)
      line = tk.trimStart()
      cy += lh
    } else {
      line += tk
    }
  }
  if (line.trim()) ctx.fillText(line.trimEnd(), x, cy)
}
