/**
 * Creates minimal valid PNG placeholder icons without any dependencies.
 * Uses raw PNG binary encoding.
 * Run: node scripts/create-placeholder-icons.mjs
 */

import { writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { deflateSync } from 'zlib'

const __dirname = dirname(fileURLToPath(import.meta.url))
const iconsDir = join(__dirname, '..', 'public', 'icons')
mkdirSync(iconsDir, { recursive: true })

function crc32(buf) {
  let crc = 0xFFFFFFFF
  for (const byte of buf) {
    crc ^= byte
    for (let i = 0; i < 8; i++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0)
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0
}

function chunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const crcBuf = Buffer.concat([typeBytes, data])
  const crcVal = Buffer.alloc(4)
  crcVal.writeUInt32BE(crc32(crcBuf), 0)
  return Buffer.concat([len, typeBytes, data, crcVal])
}

function createPNG(size) {
  // Near-black background (#0e0e0e) with a muted gold center pixel cluster
  const bg = [0x0e, 0x0e, 0x0e]
  const gold = [0xc9, 0xa8, 0x4c]
  const cx = Math.floor(size / 2)
  const cy = Math.floor(size / 2)
  const r = Math.floor(size * 0.35)

  const rows = []
  for (let y = 0; y < size; y++) {
    const row = [0] // filter byte
    for (let x = 0; x < size; x++) {
      const dx = x - cx
      const dy = y - cy
      const dist = Math.sqrt(dx * dx + dy * dy)
      // Ring
      if (Math.abs(dist - r) < size * 0.025) {
        row.push(...gold)
      } else {
        row.push(...bg)
      }
    }
    rows.push(Buffer.from(row))
  }

  const rawData = Buffer.concat(rows)
  const compressed = deflateSync(rawData)

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr.writeUInt8(8, 8)  // bit depth
  ihdr.writeUInt8(2, 9)  // color type: RGB
  ihdr.writeUInt8(0, 10) // compression
  ihdr.writeUInt8(0, 11) // filter
  ihdr.writeUInt8(0, 12) // interlace

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const SIZES = [192, 512]

for (const size of SIZES) {
  const png = createPNG(size)
  writeFileSync(join(iconsDir, `icon-${size}x${size}.png`), png)
  console.log(`✓ icon-${size}x${size}.png`)
}

console.log('\nPlaceholder icons created. Replace with branded assets for production.')
