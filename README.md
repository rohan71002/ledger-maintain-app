# LedgerPro — Personal Accounts Manager

A beautiful, fully local personal ledger app. All data saved in **data.json** inside the project folder.

## Quick Start

```bash
npm install
npm run dev
# Open http://localhost:5173
```

## Features

- **Dashboard** — Stats, cash position, all ledger balances
- **Master** — Add/delete Items (with unit) and Ledger accounts
- **Entry Form** — Send Items (multi-item per entry), Send Cash, Receive Cash
  - ✏️ **Edit any entry** — click the Edit button on any row
- **Ledger View** — Traditional double-sided T-format ledger
  - 📷 **Export as PNG** — screenshot of the ledger
  - 📊 **Export as Excel** — full ledger in .xlsx format
- **Theme Switcher** — 4 themes: Dark Gold, Light, Ocean, Forest
- **Export/Import JSON** — full data backup from sidebar

## Data

All data is stored in `data.json` in the project root. It travels with the ZIP.

## Tech Stack

React 18 + Vite + Express + html2canvas + xlsx
