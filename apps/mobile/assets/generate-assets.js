/**
 * CIRCL asset generator
 * Produces icon.png (1024×1024), splash.png (1284×2778), adaptive-icon.png (1024×1024)
 * matching the Venn-diagram logomark from CirclLogo.tsx exactly.
 *
 * Usage:
 *   npm install sharp   (one-time, safe to add to devDependencies)
 *   node assets/generate-assets.js
 */

'use strict'

const sharp = require('sharp')
const path  = require('path')

const OUT = __dirname   // write PNGs alongside this script

// Brand palette (matches constants.ts + CirclLogo.tsx)
const C = {
  midnight: '#1A1A2E',
  amber:    '#E8A838',
  teal:     '#1A6B8A',   // right-circle colour from CirclLogo.tsx
  mint:     '#4ECCA3',
}

/**
 * Returns the three SVG <circle> elements that form the CIRCL logomark.
 * Proportions are taken verbatim from CirclLogo.tsx so runtime and assets match.
 * @param {number} s  — total bounding-box size in px
 * @param {number} ox — x offset to apply to all centres
 * @param {number} oy — y offset to apply to all centres
 */
function circles(s, ox = 0, oy = 0) {
  const r   = s * 0.306
  const cx1 = ox + s * 0.361   // amber  — top-left
  const cx2 = ox + s * 0.639   // teal   — top-right
  const cx3 = ox + s * 0.5     // mint   — bottom-centre
  const cy1 = oy + s * 0.361
  const cy3 = oy + s * 0.639

  return [
    `<circle cx="${f(cx1)}" cy="${f(cy1)}" r="${f(r)}" fill="${C.amber}" opacity="0.9"/>`,
    `<circle cx="${f(cx2)}" cy="${f(cy1)}" r="${f(r)}" fill="${C.teal}"  opacity="0.85"/>`,
    `<circle cx="${f(cx3)}" cy="${f(cy3)}" r="${f(r)}" fill="${C.mint}"  opacity="0.8"/>`,
  ].join('\n    ')
}

/** Round to 2 dp to keep SVG compact */
const f = n => Math.round(n * 100) / 100

// ── Asset definitions ────────────────────────────────────────────────────────

/** 1024×1024 — rounded-rect midnight bg + logo at 60 % scale */
function iconSvg() {
  const W = 1024, H = 1024
  const logoSize = 614          // ≈60 % of 1024
  const ox = (W - logoSize) / 2
  const oy = (H - logoSize) / 2
  const rx = Math.round(W * 0.22)   // iOS squircle-ish corner radius

  return svg(W, H, `
  <rect width="${W}" height="${H}" rx="${rx}" ry="${rx}" fill="${C.midnight}"/>
  ${circles(logoSize, ox, oy)}`)
}

/** 1284×2778 (iPhone 12 Pro Max) — full-bleed midnight + logo centred, lifted slightly */
function splashSvg() {
  const W = 1284, H = 2778
  const logoSize = 480
  const ox = (W - logoSize) / 2
  const oy = (H - logoSize) / 2 - 120   // nudge above true centre

  return svg(W, H, `
  <rect width="${W}" height="${H}" fill="${C.midnight}"/>
  ${circles(logoSize, ox, oy)}`)
}

/**
 * 1024×1024 — transparent background.
 * Android adds backgroundColor="#1A1A2E" from app.json.
 * Logo uses 68 % of canvas so the mark sits comfortably inside the 66 % safe zone
 * after Android's adaptive-icon scaling (108/72 ratio keeps edges clear).
 */
function adaptiveIconSvg() {
  const W = 1024, H = 1024
  const logoSize = 696          // 68 % of 1024 ≈ safe-zone centre
  const ox = (W - logoSize) / 2
  const oy = (H - logoSize) / 2

  return svg(W, H, `
  ${circles(logoSize, ox, oy)}`)
}

function svg(w, h, body) {
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}
</svg>`
}

// ── Runner ───────────────────────────────────────────────────────────────────

const ASSETS = [
  { file: 'icon.png',          w: 1024, h: 1024, src: iconSvg },
  { file: 'splash.png',        w: 1284, h: 2778, src: splashSvg },
  { file: 'adaptive-icon.png', w: 1024, h: 1024, src: adaptiveIconSvg },
]

;(async () => {
  console.log('CIRCL — generating assets …\n')
  for (const { file, w, h, src } of ASSETS) {
    const outPath = path.join(OUT, file)
    await sharp(Buffer.from(src()))
      .resize(w, h)
      .png({ compressionLevel: 9 })
      .toFile(outPath)
    console.log(`  ✓  ${file}  (${w}×${h})`)
  }
  console.log('\nAll done. Run `expo start` to verify.')
})().catch(err => {
  console.error('\nError:', err.message)
  if (err.message.includes("Cannot find module 'sharp'")) {
    console.error('Run `npm install sharp` first, then re-run this script.')
  }
  process.exit(1)
})
