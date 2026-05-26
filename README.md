# פוקידע (Pokédex) - Pokemon Data App

A React Native mobile app (Android & iOS) that works like a real Pokédex. Scan any Pokémon card with your phone camera and get full details in Hebrew — both as text and read aloud by voice.

## Features

- **Card Scanning** — Point your camera at a Pokémon card for instant recognition
- **Hebrew First** — All content in Hebrew with full RTL layout
- **Text-to-Speech** — Hear Pokémon info read aloud in Hebrew
- **Pokémon Details** — Name, type, abilities, stats, evolutions, moves, and card price
- **Browse & Search** — Search by Hebrew or English name, filter by type/generation
- **Collection Tracking** — Keep track of all Pokémon you've scanned

## Tech Stack

- **Framework**: React Native (via Nx monorepo)
- **Platforms**: Android & iOS
- **Language**: TypeScript

## Project Structure

```
apps/pokemon-data-app/
├── product-requirements/     # Product specs & UX docs
│   └── 01-user-journey-and-ux.md
├── src/
│   ├── app/
│   │   └── App.tsx           # Main application component
│   └── main.tsx              # Entry point
├── android/                  # Android native project
├── ios/                      # iOS native project
├── app.json                  # React Native config
├── metro.config.js           # Metro bundler config
└── project.json              # Nx project config
```

## Getting Started

### Prerequisites

- Node.js 18+
- React Native CLI
- For iOS: Xcode, CocoaPods
- For Android: Android Studio, Android SDK

### Install Dependencies

```bash
npm install
```

### Run the App

```bash
# iOS
nx run pokemon-data-app:run-ios

# Android
nx run pokemon-data-app:run-android

# Install iOS pods (required before first iOS run)
nx run pokemon-data-app:pod-install
```

### Build

```bash
# iOS
nx run pokemon-data-app:build-ios

# Android
nx run pokemon-data-app:build-android
```

### Test

```bash
nx test pokemon-data-app
```

### Lint

```bash
nx lint pokemon-data-app
```

## Documentation

- [User Journey & UX Spec](./product-requirements/01-user-journey-and-ux.md) — Full UX specification with user journeys, RTL design system, scanning UX, and TTS specs
