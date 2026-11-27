# LyricVision — Quick Start

## One-time Spotify Setup (5 minutes)

### 1. Create a Spotify App
1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Log in → **Create App**
3. Fill in:
   - **App name**: LyricVision (anything)
   - **Redirect URI**: `file:///` won't work — you need to serve it locally.

### 2. Serve the app locally
Open a terminal in the `visualizer/` folder and run **any** of:

```bash
# Python (usually pre-installed)
python -m http.server 8888

# Node (if installed)
npx serve . -p 8888
```

Then open **http://localhost:8888** in your browser.

Set your Spotify app's **Redirect URI** to: `http://localhost:8888/`

### 3. Launch LyricVision
1. Paste your **Client ID** into the setup screen
2. Click **Authorize with Spotify** → approve the popup
3. Click **Launch Visualizer**
4. Play any song on Spotify
5. Press **F** or ⛶ for fullscreen

## Controls
| Key / Button | Action |
|---|---|
| `F` | Toggle fullscreen |
| `Esc` | Close settings panel |
| `⚙` | Open settings |
| `←` | Back to setup |

## Features
- 🎵 **Auto-detects** your currently playing Spotify track
- 📝 **Synced lyrics** — one word lights up at a time (from lrclib.net)
- 🎨 **Vibe detection** — backgrounds and colors auto-match song energy/mood
  - Energetic → electric purple lightning
  - Happy → green bubbles
  - Chill → blue ocean waves
  - Sad → rain + indigo
  - Romantic → pink petals
  - Angry → fire & embers
  - Dreamy → star field
- ✨ **4 lyric animation styles**: Glow, Pop, Wave, Slide
- 📐 **5 font sizes** adjustable in settings
- 🌙 **Manual themes**: Neon, Fire, Ocean, Pastel, Dark

## Troubleshooting
- **"No synced lyrics"** — The song may not be in lrclib's database. The visualizer still runs.
- **Lyrics out of sync** — Spotify's API has ~1-2 second delay. The app compensates using local clock interpolation.
- **CORS error** — Make sure you're running the app via `http://localhost:XXXX`, not `file://`.
