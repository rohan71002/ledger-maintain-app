const express = require('express')
const fs = require('fs')
const path = require('path')

const app = express()
const PORT = process.env.PORT || 3001

// ── DATA FILE PATH ─────────────────────────────────────────────────────────
// On Render: mount a disk at /data and set DATA_DIR=/data in env vars
// On Railway: set DATA_DIR=/app/storage (add a volume) or leave unset (uses project root)
// Locally: uses the project root (same as before)
const DATA_DIR = process.env.DATA_DIR || __dirname
const DATA_FILE = path.join(DATA_DIR, 'data.json')

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

app.use(express.json({ limit: '10mb' }))

// ── SERVE REACT BUILD (production) ────────────────────────────────────────
const DIST = path.join(__dirname, 'dist')
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST))
}

// ── DEFAULT DATA ───────────────────────────────────────────────────────────
const DEFAULT_DATA = { items: [], ledgers: [], entries: [] }

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      // On first run, seed with the bundled data.json if it exists
      const seed = path.join(__dirname, 'data.json')
      if (fs.existsSync(seed) && DATA_FILE !== seed) {
        fs.copyFileSync(seed, DATA_FILE)
        console.log(`📋 Seeded data from ${seed} → ${DATA_FILE}`)
      } else {
        fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2))
      }
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'))
  } catch (err) {
    console.error('Error reading data:', err.message)
    return DEFAULT_DATA
  }
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2))
    return true
  } catch (err) {
    console.error('Error writing data:', err.message)
    return false
  }
}

// ── API ROUTES ─────────────────────────────────────────────────────────────
app.get('/api/data', (req, res) => {
  res.json(readData())
})

app.post('/api/data', (req, res) => {
  const data = req.body
  if (!data || !Array.isArray(data.items) || !Array.isArray(data.ledgers) || !Array.isArray(data.entries)) {
    return res.status(400).json({ error: 'Invalid data structure' })
  }
  const ok = writeData(data)
  ok ? res.json({ success: true }) : res.status(500).json({ error: 'Failed to write data' })
})

// ── FALLBACK → React app for all non-API routes ────────────────────────────
app.get('*', (req, res) => {
  const index = path.join(DIST, 'index.html')
  if (fs.existsSync(index)) {
    res.sendFile(index)
  } else {
    res.status(404).send('App not built. Run: npm run build')
  }
})

app.listen(PORT, () => {
  console.log(`\n✅ LedgerPro running at http://localhost:${PORT}`)
  console.log(`📁 Data file: ${DATA_FILE}`)
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}\n`)
})
