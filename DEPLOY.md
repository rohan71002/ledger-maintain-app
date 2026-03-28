# Deploying LedgerPro

Your data lives in `data.json`. Both Render and Railway support persistent disks,
so your data survives restarts and redeployments.

---

## Option A — Render (Recommended, Free Tier)

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/ledger-app.git
git push -u origin main
```

### Step 2 — Deploy on Render
1. Go to https://render.com and sign in (free account)
2. Click **New → Web Service**
3. Connect your GitHub repo
4. Render will auto-detect `render.yaml` — click **Apply**
5. It will automatically:
   - Run `npm install && npm run build`
   - Start with `npm start`
   - Mount a 1 GB persistent disk at `/data`
   - Set `DATA_DIR=/data` so `data.json` writes there

### Step 3 — Seed your existing data
On first deploy, the server automatically copies your local `data.json`
(with all your items pre-loaded) into the persistent disk. Nothing to do!

> ⚠️ **Important:** Render's free tier spins down after 15 min of inactivity.
> First request after sleep takes ~30s. Upgrade to Starter ($7/mo) to avoid this.

---

## Option B — Railway

### Step 1 — Push to GitHub (same as above)

### Step 2 — Deploy on Railway
1. Go to https://railway.app and sign in
2. Click **New Project → Deploy from GitHub repo**
3. Select your repo — Railway reads `railway.json` automatically
4. It will build and deploy

### Step 3 — Add a Volume (for persistent data.json)
1. In Railway dashboard, click your service
2. Go to **Volumes** tab → **Add Volume**
3. Set **Mount Path** to `/app/storage`
4. Go to **Variables** tab → Add:
   ```
   DATA_DIR = /app/storage
   ```
5. Redeploy — your data will now persist across deploys

---

## How data.json seeding works

When the server starts for the first time on a new disk:
- It checks if `data.json` exists in `DATA_DIR` (e.g. `/data`)
- If not, it copies your bundled `data.json` (with all items pre-loaded) from the project root
- All your 23 items (ARHAR DAAL, RICE, etc.) will be there on first run

On subsequent restarts, it just reads the existing file — all your ledgers, entries, everything intact.

---

## Running locally (unchanged)

```bash
npm install
npm run dev
# Open http://localhost:5173
```

---

## Environment Variables

| Variable   | Default         | Description                          |
|------------|-----------------|--------------------------------------|
| `PORT`     | `3001`          | Server port (set automatically by platform) |
| `DATA_DIR` | project root    | Directory where `data.json` is stored |
| `NODE_ENV` | `development`   | Set to `production` on deploy        |

