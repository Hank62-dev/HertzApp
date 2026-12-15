<div align="center">

<img src="public/favicon.svg" alt="Hertz logo" width="88" />

# Hertz

**See the music you are playing.**

A music player where sand on a vibrating 3D plate draws the strongest frequency of the song, live.<br />
Free tracks from independent artists on Audius. The interface is in Vietnamese.

[**Live app**](https://hertzapp.vercel.app) · [How it works](#how-it-works) · [Report an issue](https://github.com/Hank62-dev/HertzApp/issues)

[![License: MIT](https://img.shields.io/badge/license-MIT-059669.svg)](LICENSE)
![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?logo=threedotjs&logoColor=white)
![Web Audio](https://img.shields.io/badge/Web%20Audio-API-e34f26)

<br />

<img src="docs/images/home.webp" alt="Hertz home page with the sand plate moving to a song" width="860" />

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
| 🏜️ **Sand plate** | 46,000 grains form one of 24 Chladni figures, chosen by the strongest frequency playing right now. |
| 🎨 **Color from the artwork** | The stage, the sand and the controls take their hue from the cover of the current track. |
| 🎧 **Full player** | Seek, shuffle, repeat, volume, lock-screen controls and keyboard shortcuts. |
| 📜 **Queue** | Play next, add to the end, remove, and reorder by dragging or with the arrow keys. |
| 🔎 **Discover** | Weekly trending by genre, curated mixes, lesser-known artists, and search. |
| ❤️ **Library** | Liked tracks and your own playlists, saved in the browser. No account needed. |
| ♿ **Accessible** | Works with a keyboard, respects the reduced motion setting, and shows the artwork when WebGL is missing. |

<p align="center">
  <img src="docs/images/now-playing.webp" alt="The full-screen sand plate with the queue" width="420" />
  &nbsp;
  <img src="docs/images/search.webp" alt="Search results for lofi" width="420" />
</p>

### Keyboard shortcuts

| Key | Action |
|---|---|
| <kbd>Space</kbd> | Play or pause |
| <kbd>←</kbd> <kbd>→</kbd> | Go back or forward 10 seconds |

## How it works

1. **Listen**: a Web Audio analyser reads the spectrum of the song while it plays.
2. **Find** the strongest frequency between 55 Hz and 3,500 Hz. Higher notes get a small boost, because bass always carries more energy.
3. **Draw**: the frequency picks a figure, and a shader moves every grain to the lines where the plate stays still. Higher notes make finer patterns.

The idea comes from [Ernst Chladni](https://en.wikipedia.org/wiki/Ernst_Chladni), who made sound visible with sand on metal plates. The figures follow his formula, but matching one to a frequency is an artistic choice, not a physical simulation of a real plate.

## Tech stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, React Router, Tailwind CSS v4, shadcn/ui |
| **3D and motion** | Three.js, React Three Fiber, GLSL shaders, Motion |
| **Audio** | Web Audio API, Media Session API |
| **Data and state** | TanStack Query, Zustand, Zod, React Hook Form |
| **Tooling** | pnpm, ESLint, Vitest, Vercel |

## Architecture

```mermaid
flowchart LR
    Audius["Audius API"]

    subgraph Browser["Hertz (browser only)"]
        Query["entities<br/>tracks, mixes, artists"]
        Store["player store<br/>queue, position"]
        Engine["audio engine"]
        Plate["sand plate<br/>(GLSL)"]
        Library["library"]
        Saved[("localStorage")]
    end

    Audius -- "JSON, checked with Zod" --> Query --> Store --> Engine
    Audius -- "audio stream" --> Engine -- spectrum --> Plate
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

Open **http://localhost:5173**. There is no backend, API key or environment variable to set up.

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

The app is a static site. On **Vercel**, import the repository and deploy: [`vercel.json`](vercel.json) sends every path to `index.html` so links to inner pages work.

## Project structure

```text
HertzApp/
├── src/
│   ├── app/          # Layout, router, global styles
│   ├── pages/        # Home, search, artist, mix, library, playlist
│   ├── widgets/      # Player with the sand plate, track list
│   ├── features/     # Playback and queue, likes and playlists
│   ├── entities/     # Track, collection
│   └── shared/       # UI kit, Audius client, helpers
├── test/             # Queue, player store, parsing, figures
├── docs/images/      # README screenshots
└── vercel.json
```

## Data source

Music, artwork and artist details come from [Audius](https://audius.co) through its public API. They belong to the artists who uploaded them and are not covered by this project's license.

## License

Released under the [MIT License](LICENSE). © 2026 Võ Gia Huy.
