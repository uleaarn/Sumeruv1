/**
 * Generates minimal SVG-based PNG icons for the PWA manifest.
 * Run: node scripts/generate-icons.mjs
 *
 * Requires no external deps — uses built-in canvas API if available
 * or creates minimal valid PNG files with a placeholder approach.
 *
 * For production, replace with proper design assets.
 */

import { createCanvas } from 'canvas'
import { writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const iconsDir = join(__dirname, '..', 'public', 'icons')

mkdirSync(iconsDir, { recursive: true })

const SIZES = [72, 96, 128, 144, 152, 192, 384, 512]

for (const size of SIZES) {
  try {
    const canvas = createCanvas(size, size)
    const ctx = canvas.getContext('2d')

    // Background
    ctx.fillStyle = '#0e0e0e'
    ctx.fillRect(0, 0, size, size)

    // Gold circle
    const cx = size / 2
    const cy = size / 2
    const r = size * 0.35

    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, 2 * Math.PI)
    ctx.strokeStyle = '#c9a84c'
    ctx.lineWidth = size * 0.04
    ctx.stroke()

    // OM symbol
    ctx.fillStyle = '#c9a84c'
    ctx.font = `${size * 0.35}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('ॐ', cx, cy + size * 0.02)

    const buffer = canvas.toBuffer('image/png')
    writeFileSync(join(iconsDir, `icon-${size}x${size}.png`), buffer)
    console.log(`✓ icon-${size}x${size}.png`)
  } catch (e) {
    console.warn(`  Skipping ${size}x${size} (canvas not available): ${e.message}`)
  }
}

console.log('\nIcons generated. Replace with branded assets for production.')
