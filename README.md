<div align="center">

<img src="public/logo.png" alt="Lumi Logo" width="120" height="120" style="border-radius: 24px;" />

# Lumi — Prime Edition
### *Your Music Companion.*

**A premium offline-first desktop music player — built for people who own their music and want it played beautifully.**

[![Platform](https://img.shields.io/badge/Platform-Windows-0078D4?style=flat-square&logo=windows)](#)
[![Electron](https://img.shields.io/badge/Desktop-Electron%2031-47848F?style=flat-square&logo=electron)](#)
[![React](https://img.shields.io/badge/UI-React%2018-61DAFB?style=flat-square&logo=react)](#)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript)](#)
[![Vite](https://img.shields.io/badge/Build-Vite-646CFF?style=flat-square&logo=vite)](#)
[![Tailwind](https://img.shields.io/badge/Styles-Tailwind%20CSS-38BDF8?style=flat-square&logo=tailwindcss)](#)
[![License](https://img.shields.io/badge/License-Personal%20Use-22c55e?style=flat-square)](#)

---

</div>

## What is Lumi?

Lumi is a **premium Windows desktop music player** built for listeners who are tired of renting access to their own taste.

It does not require an account. It does not serve ads. It does not collect data. It does not tell you what to listen to next. It plays **your music** — from your local folders or your own Google Drive — with an interface polished enough to make the experience feel like it deserves the music it plays.

The name *Lumi* comes from the Latin root for **light.** The design follows from that: dark, calm, and illuminating — a space that belongs to the listener and no one else.

> *"I didn't want a music player that told me what to listen to.*
> *I wanted one that got out of the way and just played the music."*
> — Lukan D'nivara, Developer

---

## Philosophy

Most music software today is built around a business model. Subscriptions, recommendations, discovery algorithms, data pipelines — the listener is a product, not a person.

Lumi is built around a different idea: **music should belong to the listener.**

This means:
- No subscriptions. No accounts. No login screens.
- No telemetry, analytics, or crash reporters phoning home.
- No streaming dependency — your library works offline, always.
- No third-party servers. Google Drive integration uses your own storage, accessed through your own API key.
- No compromise on quality. If your file is 24-bit FLAC, that is exactly what plays.

Lumi Prime Edition is the desktop expression of that philosophy — a native Windows application built to feel as considered and permanent as the music collection it holds.

---

## Platform

| Platform | Technology | Status |
|----------|-----------|--------|
| **Windows** (PC / Laptop) | Electron 31 + React 18 | ✅ Available |

---

## Features

### 🚀 Launch Experience
- **Custom splash screen** with animated fade-in and a *"Yours, Lumi."* introduction sequence
- Animated cat companion present during startup — the first thing you see feels intentional
- Premium launch animation that sets the tone before the library loads

### 🖥️ Desktop Shell
- **Glassmorphism custom title bar** with native Electron window controls (minimise, maximise, close)
- Fully **draggable custom title bar** — no default OS chrome interrupts the design
- Modern hover animations and smooth view transitions throughout
- Responsive layout that reflows gracefully at any window size

### 🎵 Audio Playback
- **True lossless local playback** — MP3, FLAC, WAV, ALAC, OGG, AAC, M4A, OPUS, AIFF, APE and more
- Hi-Res audio support — 24-bit / 96kHz / 192kHz files play natively with no downsampling
- Powered by Chromium's native audio decoder — no transcoding, no quality loss
- Full **play, pause, skip, seek, shuffle, repeat one, repeat all** — all working correctly with the live queue

### 📁 Local Library
- Connect any folder from your PC as a playlist — Lumi reads it permanently
- **Automatic metadata extraction** via `music-metadata` — title, artist, album, cover art read from embedded ID3 / FLAC / M4A tags
- Folders stay connected across every app restart — **no re-importing, ever**
- **Refresh** any playlist to pick up new files added to the folder after the initial scan

### ☁️ Google Drive Streaming
- Paste a public Google Drive folder link → Lumi creates an online playlist instantly
- **Stream your music from your own cloud** — no third-party servers, no middlemen
- Drive playlists persist across sessions identically to local ones
- Offline and online playlists coexist in the same library, clearly labelled

### 🎨 Playlist Management
- **Custom playlist cover photos** — upload any image to personalise your playlists
- **Rename playlists** inline — click the title to edit, just like Spotify
- **Sort by name or date modified**, ascending and descending
- **Search within a playlist** — live-filtered results as you type, with a clear button

### 🖼️ Full-Screen Now Playing
Two display modes, toggled with a single button:

**Cover Art Mode** — large, beautiful album artwork fills the screen. If the file has no embedded art, Lumi uses a stable, hash-assigned image from your default art collection so no song is ever blank.

**Vinyl Record Mode** — an animated spinning vinyl disc with real concentric groove rings and a pivoting tonearm. The record rotates while playing, holds position when paused, and the arm lifts and returns smoothly on track changes.

### 🎛️ Now Playing Bar
- Persistent mini-player anchored to the bottom of every screen
- Thin clickable progress line — click anywhere to seek instantly
- Song title, artist, volume slider, queue toggle, transport controls — all in one compact bar
- Expands to full-screen player on click

### 📋 Live Queue Sidebar
- Slide-in queue panel showing **Now Playing** and **Up Next** in play order
- Queue correctly reflects shuffle order — shows the actual upcoming sequence, not the original list
- Click any song in the queue to jump to it immediately

### 🔀 Shuffle & Repeat
- **Shuffle Play** — starts from a random song and builds a shuffled queue
- **Repeat All** — loops the entire playlist when the queue ends
- **Repeat One** — loops the current song indefinitely
- All three modes interact correctly with skip, autoplay, and the live queue

### ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Space` | Play / Pause |
| `Ctrl + →` | Next song |
| `Ctrl + ←` | Previous song |

### 🔔 Windows System Media Controls
- **Notification area** — song title, artist, cover art, and working prev / play / pause / next buttons
- **Taskbar thumbnail toolbar** — hover the Lumi icon for transport controls in the preview popup
- **Media keys** on keyboard work natively
- **Lock screen** now-playing display
- Powered by the Web **MediaSession API** integrated with Windows SMTC

### 🐱 Lumi Cat Companion
The cat is not a gimmick. It is a deliberate design decision.

A draggable animated cat lives on the UI across every screen. It cycles through **sitting, walking, running, and sleeping** states using weighted random transitions and your own GIF files. It moves autonomously, bounces off screen edges, flips direction, and occasionally surfaces mood bubbles — *"Meow~"*, *"Zzz..."*, *"on patrol..."*

You can grab it and move it anywhere. It resumes its own life when you let go.

The idea is simple: a music player is something you spend hours inside. It should have a personality.

---

## What Makes Lumi Different

Lumi is not competing with Spotify, Apple Music, or JioSaavn. Those are streaming platforms built around catalogue access and discovery. Lumi serves a fundamentally different listener — one who already owns their music, or stores it in their own cloud, and simply wants an excellent place to play it.

| Feature | **Lumi Prime** | Spotify | Apple Music | JioSaavn |
|---------|:---:|:---:|:---:|:---:|
| Local library ownership | ✅ | ❌ | ✅ | ❌ |
| Plays from your Google Drive | ✅ | ❌ | ❌ | ❌ |
| Lossless local playback | ✅ | ❌ | ✅ | ❌ |
| Works fully offline | ✅ | Limited | Limited | ❌ |
| Subscription required | ❌ | ✅ | ✅ | ✅ |
| Advertisements | ❌ | ✅ (free tier) | ❌ | ✅ (free tier) |
| Account required | ❌ | ✅ | ✅ | ✅ |
| Data collection | ❌ | ✅ | ✅ | ✅ |
| Native Windows desktop app | ✅ | ✅ | ❌ | ❌ |
| Custom UI & theming | ✅ | ❌ | ❌ | ❌ |
| Vinyl record player mode | ✅ | ❌ | ❌ | ❌ |
| Animated desktop companion | ✅ | ❌ | ❌ | ❌ |

---

## Tech Stack

### Frontend
| Tool | Purpose |
|------|---------|
| **React 18** | UI framework and component model |
| **TypeScript** | Type safety across all components and IPC boundaries |
| **Vite** | Build tool and hot-reload dev server |
| **Tailwind CSS** | Utility-first styling system |
| **Lucide React** | Icon library |

### Desktop
| Tool | Purpose |
|------|---------|
| **Electron 31** | Desktop shell, native OS integration, custom protocols |
| **electron-builder** | Packages the app into a Windows NSIS installer |
| **electron-store** | Persistent local data — playlists, songs, last session |
| **music-metadata** | Reads embedded ID3 / FLAC / M4A tags and album art |
| **Node.js `zlib`** | Runtime PNG generation for taskbar thumbnail toolbar icons |
| **Web MediaSession API** | SMTC integration — notification, lock screen, media keys |
| **Google Drive API v3** | Cloud playlist listing and audio streaming |

---

## Getting Started

### Prerequisites
- **Node.js** v18 or later — [nodejs.org](https://nodejs.org)
- **Git**

### Clone and install

```bash
git clone https://github.com/your-username/lumi.git
cd lumi
npm install
```

### Run in development

```bash
npm run dev
```

This starts the Vite dev server and launches the Electron window simultaneously. Changes to React components hot-reload instantly.

### Build the production application

```bash
npm run dist
```

This runs `npm run build`. For an unpacked build without an installer, use `npm run build:dir`.

Electron Builder compiles the React UI, packages it with Electron, and generates a Windows NSIS installer at:

```
release/
  Lumi Setup 1.0.0.exe   ← double-click to install
```

The installer creates Start Menu and desktop shortcuts. No additional runtime is required on the target machine.

> **First-time run on Windows:** You may see a SmartScreen prompt — *"Windows protected your PC."*
> Click **More info → Run anyway.** This appears because the application is not code-signed with a commercial certificate. It is expected and safe.

---

## Configuration

### Default artwork
Place image or GIF files in `public/default album/` named sequentially:
```
public/
  default album/
    default-art-1.gif
    default-art-2.png
    default-art-3.gif
    ...
```
Lumi discovers these at startup and assigns them to songs with no embedded cover art using a stable hash — so each song always displays the same image, consistently, even across restarts.

### Cat companion
Place animated GIF files in `public/cat/`:
```
public/
  cat/
    sitting.gif
    walking.gif
    running.gif
    sleeping.gif
```

### Google Drive
Lumi uses the Drive API key defined in `src/services/DriveService.ts`.
To use your own key: create a project in [Google Cloud Console](https://console.cloud.google.com), enable the **Google Drive API**, generate an API key, and replace the value in that file.

Your Drive folders must be shared as **"Anyone with the link → Viewer"** for streaming to work.

---

## Privacy

Lumi collects no data. Zero.

There are no analytics, no crash reporters, no telemetry, no user accounts, and no external servers operated by this project. Playlist data and session state are stored locally in your operating system's user application data folder (`%APPDATA%\lumi-data`).

The Google Drive API key makes requests directly to Google's servers on your behalf, to list and stream files from your own folders. No data is routed through any intermediate server.

---

## Acknowledgements

- **Van Gogh's *The Starry Night*** — the entire colour palette originates here
- **Electron** — for making a real desktop app possible without a native-code rewrite
- **ExoPlayer / Media3 team** — whose architectural decisions informed the playback model
- Every artist whose music made building this feel like it mattered

---

<div align="center">

**Lumi Prime Edition** · *Your Music Companion.*

Built with 🎵 by **Lukan D'nivara**

</div>
