<div align="center">

<img src="public/favicon.svg" alt="Hertz logo" width="88" />

# Hertz

**See the music you are playing.**

A music player built as one moving piece of op art: the shapes, the letters and the seek bar all follow the song.<br />
Free tracks from Audius, videos from YouTube, and lyrics that fill as they are sung. The interface is in Vietnamese.

[**Live app**](https://hertzapp.vercel.app) · [How it works](#how-it-works) · [Report an issue](https://github.com/Hank62-dev/HertzApp/issues)

[![License: MIT](https://img.shields.io/badge/license-MIT-059669.svg)](LICENSE)
![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?logo=threedotjs&logoColor=white)
![Web Audio](https://img.shields.io/badge/Web%20Audio-API-e34f26)

<br />

<img src="docs/images/home.webp" alt="Hertz home page with swelling spheres moving to a song" width="860" />

</div>

---

## Table of contents

- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Data source](#data-source)
- [License](#license)

## Features

| | |
|---|---|
| 🌀 **Four illusions** | Flat dots that swell into spheres, rings that look like a spiral, lines that rise into hills, and 46,000 grains of sand forming Chladni figures. |
| 🔤 **Letters that listen** | Each letter of a title widens with its own frequency, and the seek bar is a vibrating string. |
| 🎤 **Karaoke** | Timed lyrics from LRCLIB fill with color as they are sung. Press a line to jump to it. |
| 📺 **YouTube** | Search finds songs on YouTube first, then on Audius. Videos join the same queue and playlists. |
| 🧭 **Familiar layout** | Library on the left, the page in the middle, the current song with its words on the right, the player along the bottom. |
| 💿 **Record crate** | Flip through the weekly chart as 3D sleeves by dragging. |
| 🎨 **Color from the artwork** | The whole page takes its hue from the cover of the current track. |
| 🎧 **Full player** | Seek, shuffle, repeat, volume, lock-screen controls and keyboard shortcuts. |
| 📜 **Queue** | Play next, add to the end, remove, and reorder by dragging or with the arrow keys. |
| 🔎 **Discover** | Weekly trending by genre, curated mixes, lesser-known artists, and search. |
| ❤️ **Library** | Liked tracks and your own playlists, saved in the browser. No account needed. |
| ♿ **Accessible** | Works with a keyboard, respects the reduced motion setting, and shows the artwork when WebGL is missing. |

<p align="center">
  <img src="docs/images/now-playing.webp" alt="The full-screen spiral with the queue" width="420" />
  &nbsp;
  <img src="docs/images/crate.webp" alt="The weekly chart as a crate of records" width="420" />
</p>

### Keyboard shortcuts

| Key | Action |
|---|---|
| <kbd>Space</kbd> | Play or pause |
| <kbd>←</kbd> <kbd>→</kbd> | Go back or forward 10 seconds |

## How it works

1. **Listen**: a Web Audio analyser reads the spectrum of the song while it plays.
2. **Find** the strongest frequency between 55 Hz and 3,500 Hz. Higher notes get a small boost, because bass always carries more energy.
3. **Draw**: 32 bands of the spectrum bend the spheres, the spiral and the lines in a shader. For the sand, the strongest frequency picks a figure, and every grain moves to the lines where the plate stays still.

YouTube does not let other sites read the sound of a video, so the shapes only breathe while one plays.

The idea of the sand comes from [Ernst Chladni](https://en.wikipedia.org/wiki/Ernst_Chladni), who made sound visible with sand on metal plates. The figures follow his formula, but matching one to a frequency is an artistic choice, not a physical simulation of a real plate.

## Tech stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, React Router, Tailwind CSS v4, shadcn/ui |
| **3D and motion** | Three.js, React Three Fiber, GLSL shaders, Motion |
| **Audio and video** | Web Audio API, Media Session API, YouTube IFrame Player API |
| **Data and state** | TanStack Query, Zustand, Zod, React Hook Form |
| **Tooling** | pnpm, ESLint, Vitest, Vercel |

## Architecture

```mermaid
flowchart LR
    Audius["Audius API"]
    YouTube["YouTube Data API"]
    Words["LRCLIB, Lyrics.ovh"]
    Search["api/youtube<br/>(Vercel function, holds the key)"]

    subgraph Browser["Hertz (browser)"]
        Query["entities<br/>tracks, mixes, artists"]
        Store["player store<br/>queue, position"]
        Engine["audio engine"]
        Plate["illusions and sand<br/>(GLSL)"]
        Video["YouTube player"]
        Lyrics["lyrics"]
        Library["library"]
        Saved[("localStorage")]
    end

    Audius -- "JSON, checked with Zod" --> Query --> Store --> Engine
    Audius -- "audio stream" --> Engine -- spectrum --> Plate
    YouTube --> Search --> Query
    Store --> Video
    Words --> Lyrics
    Store -- position --> Lyrics
    Store --> Saved
    Library --> Saved
```

The code follows Feature-Sliced Design: `app → pages → widgets → features → entities → shared`. ESLint reports an import that goes the wrong way between layers.

Audius is served by many independent servers, and some are often down. A cover that fails or takes longer than five seconds moves on to the next mirror, and a track that cannot be played is skipped.

## Getting started

### Prerequisites

- [Node.js 22+](https://nodejs.org)
- [pnpm](https://pnpm.io/installation)

### Install and run

```bash
git clone https://github.com/Hank62-dev/HertzApp.git
cd HertzApp
pnpm install
pnpm dev
```

Open **http://localhost:5173**. Audius, lyrics and pasted YouTube links work without any setup.

### Search YouTube (optional)

1. In [Google Cloud](https://console.cloud.google.com), create a project and enable **YouTube Data API v3**.
2. Under **Credentials**, create an **API key** and restrict it to that API.
3. Copy `.env.example` to `.env.local` and fill in `YOUTUBE_API_KEY`. On Vercel, add the same variable to the project.

Google allows 100 searches a day for the whole app, so Hertz waits for a pause in typing and keeps each answer for a day. Without a key, search shows Audius only, and pasted YouTube links still play.

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the app |
| `pnpm build` | Type-check and build |
| `pnpm preview` | Serve the build locally |
| `pnpm test` | Run the tests |
| `pnpm lint` | Check code rules and layer boundaries |
| `pnpm typecheck` | Check types |

## Deployment

The app is a static site with one function, [`api/youtube.ts`](api/youtube.ts). On **Vercel**, import the repository and deploy: [`vercel.json`](vercel.json) sends every other path to `index.html` so links to inner pages work.

## Project structure

```text
HertzApp/
├── api/              # YouTube search (Vercel function)
├── src/
│   ├── app/          # Layout, router, global styles
│   ├── pages/        # Home, search, artist, mix, library, playlist
│   ├── widgets/      # Player with the illusions, track list
│   ├── features/     # Playback and queue, lyrics, likes and playlists
│   ├── entities/     # Track, collection
│   └── shared/       # UI kit, icons, Audius and YouTube clients
├── test/             # Queue, player store, parsing, figures, lyrics, YouTube search
├── docs/images/      # README screenshots
└── vercel.json
```

## Data source

Music, artwork and artist details come from [Audius](https://audius.co) through its public API. Videos play in YouTube's own player under the [YouTube Terms of Service](https://www.youtube.com/t/terms). Lyrics come from [LRCLIB](https://lrclib.net) and [Lyrics.ovh](https://lyrics.ovh). All of it belongs to its owners and is not covered by this project's license.

## License

Released under the [MIT License](LICENSE). © 2026 Võ Gia Huy.
