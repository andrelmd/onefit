# OneFit

**English** · [Português](./README.pt-BR.md)

OneFit is an offline-first workout tracking app built with **Expo / React Native**. It lets you organize exercise and workout libraries, follow workouts set by set, track rest periods, review training history and progress, and export or import your data — all stored locally on your device.

## Features

- **Exercise library** — create, edit, and delete exercises with muscle group, equipment, and notes. Ships with starter exercises in Portuguese.
- **Workout templates** — build workouts with ordered exercises, target sets, reps, and rest times, plus an accent color. Edit or reorder exercises at any time.
- **Active workout tracking** — log weight and reps per set, pre-filled from your last completed session when available.
- **Resumable sessions** — the in-progress workout is persisted so you can leave the app and pick up where you left off.
- **Rest timer** — countdown timer between sets with local notifications and an ongoing notification on Android to jump back to the active workout.
- **History & progress** — browse past sessions, inspect set-level details, and see per-exercise stats such as averages, personal bests, total volume, and progression charts.
- **Dashboard** — weekly workout count, volume, and sets at a glance.
- **Export & import** — export and import workout templates as JSON, and export workout history as CSV (with date-range presets).
- **Local-first privacy** — all data lives in a local SQLite database. No account, backend, or network sync is required.

## Tech Stack

- [Expo](https://docs.expo.dev/) SDK 58
- React Native 0.88 / React 19
- [Expo Router](https://docs.expo.dev/router/introduction/) for file-based routing
- TypeScript (strict mode)
- `expo-sqlite` for local persistence
- `expo-notifications` for rest timer and active workout notifications
- `expo-file-system`, `expo-sharing`, and `expo-document-picker` for export/import
- `react-native-svg` for progress charts
- `node:test` for unit tests

## Project Structure

```text
src/
├── app/                    # Expo Router routes (screens and layouts)
│   ├── (tabs)/             # Home, Workouts, Exercises, History tabs
│   ├── workout/            # Active workout and workout editor screens
│   └── exercise/[id].tsx   # Exercise detail and progress screen
├── components/             # Reusable UI and feature components
│   ├── history/            # History export modal
│   ├── ui/                 # Glassmorphism UI primitives
│   └── workout/            # Rest timer bar, active workout banner, charts
├── db/                     # SQLite setup, migrations, and repositories
├── hooks/                  # Custom hooks (e.g. rest timer state)
├── services/               # File export and notifications
├── theme/                  # Design tokens (colors, spacing, radii)
├── types/                  # Domain models and TypeScript interfaces
├── utils/                  # Pure domain logic (stats, timer, export/import)
└── __tests__/              # Unit tests
```

## Getting Started

### Prerequisites

- Node.js 22 (see `.tool-versions`)
- npm
- For Android/iOS development: Android Studio or Xcode, or [Expo Go](https://expo.dev/go) for supported features. Notifications and some native modules work best with a development build.

### Installation

```bash
npm install
```

### Running the app

```bash
npm start        # Start the Expo dev server
npm run android  # Run on Android
npm run ios      # Run on iOS
npm run web      # Run in the browser
```

## Scripts

| Command                | Description                           |
| ---------------------- | ------------------------------------- |
| `npm start`            | Start the Expo development server     |
| `npm run android`      | Run the app on Android                |
| `npm run ios`          | Run the app on iOS                    |
| `npm run web`          | Run the app on the web                |
| `npm test`             | Run the unit test suite (`node:test`) |
| `npm run typecheck`    | Type-check with `tsc --noEmit`        |
| `npm run lint`         | Lint with Expo ESLint config          |
| `npm run lint:fix`     | Auto-fix lint issues                  |
| `npm run format`       | Format files with Prettier            |
| `npm run format:check` | Check formatting with Prettier        |

## Testing

```bash
npm test
npm run typecheck
npm run lint
```

The test suite covers core domain logic: exercise statistics, active-session serialization, rest timer calculations, workout import/export, history CSV generation, and date-range filtering.

## Data & Privacy

OneFit stores all data in a local SQLite database (`onefit.db`) on the device. The app does not include user accounts, analytics, or cloud synchronization.

## AI Usage Declaration

Parts of this project — including code, tests, and documentation — were created or refined with the assistance of AI coding assistants and large language models (LLMs), under human supervision.

- All AI-assisted output is reviewed, tested, and validated by the project maintainer before being accepted.
- The maintainer remains responsible for the correctness, security, licensing, and maintenance of the codebase.
- AI tools are used as development aids only; the OneFit app itself does not send user data to AI services at runtime.

## License

This project is distributed under the MIT License. See [LICENSE](./LICENSE) for details.
