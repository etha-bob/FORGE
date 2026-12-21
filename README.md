# FORGE — iPhone Workout PWA

A no-build workout logger for an adjustable bench, dumbbells, pull-up bar, and captain’s chair.
It is designed for GitHub Pages and an iPhone home-screen install.

## What it does
- Follow a rolling Lower A / Upper A / Lower B / Upper B rotation
- Walk through each exercise one at a time
- Log weight + reps per set with 5 lb tap steppers
- Auto-fill from the same exercise on the same A/B day
- Show a day-specific progression target
- Auto-starts a rest timer after every set (with beeps + phone vibration)
- Shows the upcoming exercise, set, weight, and reps on the rest timer
- Offers an optional iPhone Lock Screen rest timer through the Now Playing card
- Records total workout time from start to finish, including locked-screen rests
- Optionally logs per-set RIR and a collapsible session note
- Customizes future routines through compatible, equipment-safe substitutions
  without rewriting completed workout history
- Shares a versioned weekly Coach Report from iPhone and exports a full-history
  coaching report with progression, volume, and explicit missing-data context
- Safely merge v1/v2 backups without overwriting existing history
- Work fully offline, with local exercise cues and available start/finish photos

## Deploy the journal on GitHub Pages

In **Settings → Pages**, choose **GitHub Actions** as the publishing source.
The **Deploy FORGE to GitHub Pages** workflow publishes
`sites/forge-studio/dist` at the Pages URL when those files change on `main`.
You can also run it from the **Actions** tab.

## Make it feel like a real app on your iPhone
1. Open the live URL in **Safari** on your iPhone 16 Pro Max.
2. Tap the **Share** button → **Add to Home Screen**.
3. Launch it from the icon — it opens full-screen with no browser bars.
4. In FORGE, open **Program** and enable **Lock Screen timer** if you want rest
   countdowns in iPhone's Now Playing area. This can temporarily take over media
   controls and pause music while a rest timer is active.

## Notes
- All logs live in your phone's browser storage (localStorage). They persist
  between sessions but are tied to that browser. Don't "clear website data" for the
  site unless you want to wipe your history.
- Deploy updates at the same GitHub Pages URL to retain local data. If the URL or
  device changes, use **Data → Export** on the old install and **Data → Import**
  on the new one. Import merges safely and creates a restorable snapshot first.
- Use **Data → Share weekly coach report** for routine ChatGPT check-ins. The
  weekly JSON covers a rolling seven days and includes recent performance and
  aggregate volume context. Use **Download full history report** for onboarding
  or long-term analysis. Coach reports are separate from restorable backups.
- The rest timer keeps your screen awake during a workout (where supported).
- A GitHub Pages PWA cannot create native Live Activities or guarantee a future
  local notification after iOS fully suspends it. Lock Screen mode uses silent
  media playback to keep a system-visible countdown active and attempts a normal
  completion notification when the OS permits it.
- See [ROADMAP.md](ROADMAP.md) for the routine rationale, media research, and
  planned enhancements.

## Check the core logic

```powershell
node tests/forge-core.test.js
```

## Check the mobile journal

Serve the same directory GitHub Pages publishes from the repository root.

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory sites/forge-studio/dist
```

With Playwright and Chromium available, run `node tests/mobile.test.js` in a
second terminal. Set `FORGE_BROWSER` to use an installed Chromium browser
executable or `FORGE_URL` to use another local server. The test uses a fresh
browser profile to check phone layouts, touch navigation, keyboard space,
activity logging, workout resumption and offline use.
