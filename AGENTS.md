# Project Guidelines (Expo / React Native)

This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, maintainability, and cross-platform compatibility.

## Expo Has Changed — Do Not Trust Your Training Data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch `https://docs.expo.dev/llms.txt` — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` (and `bun test` instead of `npm test`) if the project uses Bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npm test                    # run test suite (or project's configured test runner)
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
npm run format              # format with Prettier (run at the end of every fix)
npm run lint                # lint (run at the end of every fix)
npm run lint:commit         # validate the last commit message with commitlint
```

- **Always run Prettier and lint at the end of every fix/task**, before declaring it complete.
- **Never manually alter or fight the formatting:** do not hand-edit formatting, reformat unrelated files, or change `.prettierrc`/lint config to work around rules. Let Prettier and ESLint apply the project's established formatting and lint rules.

## Engineering Standards (SOLID, Clean Code & DRY)

**Always apply DRY, SOLID, and Clean Code to every change** — features, bug fixes, refactors, and tests. Treat the rules below as mandatory review criteria, never as optional suggestions.

- **SOLID**:
  - **Single Responsibility (SRP):** Separate UI rendering (presentational components), stateful behavior/side effects (custom hooks), and domain/data logic (pure functions and services).
  - **Open/Closed & Liskov (OCP/LSP):** Favor composition over inheritance. Extend behavior via props, hooks, and typed contracts without breaking existing consumers.
  - **Interface Segregation (ISP):** Keep component props and TypeScript interfaces small, explicit, and focused. Avoid bloated "god props."
  - **Dependency Inversion (DIP):** Depend on abstractions/interfaces (e.g., inject API clients, storage adapters, or services) rather than hardcoding concrete implementations inside UI or domain logic.
- **Clean Code**:
  - Use clear, intention-revealing names; keep functions and components small and cohesive.
  - Prefer early returns over deep nesting; extract magic numbers and strings into named constants or enums.
  - Enforce strict TypeScript: avoid `any`, handle edge cases explicitly, and type public boundaries.
  - Write self-documenting code. Avoid obvious inline comments — only explain _why_ when a non-obvious constraint exists.
- **DRY (Don't Repeat Yourself)**:
  - Extract duplicated business logic into shared hooks/utils/services and repeated UI patterns into reusable components.
  - Avoid premature abstraction: wait until a pattern genuinely repeats (Rule of Three) and prioritize readability over clever indirection.

## Angular Naming & Folder Structure (Expo-Adapted)

All new and moved code must follow Angular-style naming and folder organization, adapted to Expo Router and React Native. Expo Router requires route files in `src/app/`, so routes are the only exception to the folder layout below; keep them as thin wrappers that compose feature code and contain no business logic.

### Folder Structure

```text
src/
├── app/                  # Expo Router routes only (thin route wrappers, Expo Router filenames)
├── core/                 # App-wide singletons and infrastructure (database, notifications, persistence)
│   ├── database/
│   └── services/
├── shared/               # Feature-agnostic reusable code
│   ├── components/
│   ├── hooks/
│   ├── models/
│   ├── theme/
│   └── utils/
└── features/             # Feature modules, one folder per domain area
    └── <feature>/
        ├── components/
        ├── hooks/
        ├── models/
        ├── services/
        └── utils/
```

- **Features:** Domain logic lives under `src/features/<feature>/`. Never import another feature's internal files; expose a feature's public API through its `index.ts` barrel when cross-feature reuse is required.
- **Core:** Use `src/core/` for singletons and platform/infrastructure concerns shared across the app (database, notifications, file export).
- **Shared:** Use `src/shared/` only for code reused by multiple features (Rule of Three). Components, hooks, models, theme, and utils belong here when they are not feature-specific.
- **No catch-all folders:** Do not add new top-level folders outside `app/`, `core/`, `shared/`, and `features/`. Legacy folders (`components/`, `db/`, `hooks/`, `services/`, `theme/`, `types/`, `utils/`) should be migrated into the structure above whenever a file is moved or substantially modified.

### Naming Conventions

- **Files and folders:** `kebab-case` with Angular role suffixes:
  - `*.component.tsx` — React components (e.g. `exercise-card.component.tsx`)
  - `*.service.ts` — services and business/infrastructure logic (e.g. `workout.service.ts`)
  - `*.repository.ts` — data access repositories (e.g. `exercise.repository.ts`)
  - `*.model.ts` — domain models, interfaces, and types (e.g. `workout.model.ts`)
  - `*.util.ts` — pure utility functions (e.g. `timer.util.ts`)
  - `*.hook.ts` / `*.hook.tsx` — custom hooks (e.g. `use-rest-timer.hook.ts`)
  - `*.constants.ts` — constants and enums (e.g. `rest-timer.constants.ts`)
- **Routes exception:** Files in `src/app/` keep Expo Router naming (`index.tsx`, `[id].tsx`, `_layout.tsx`, `(tabs)/`).
- **Symbols:**
  - Components: `PascalCase` with the `Component` suffix (e.g. `ExerciseCardComponent`).
  - Services/repositories: `PascalCase` with `Service`/`Repository` suffix (e.g. `WorkoutService`, `ExerciseRepository`).
  - Models/interfaces/types: `PascalCase` nouns with **no `I` prefix** (e.g. `Workout`, `Exercise`).
  - Hooks: `use` + `PascalCase` (e.g. `useRestTimer`).
  - Functions/variables: `camelCase`; constants: `UPPER_SNAKE_CASE`.
- **Tests:** Follow `<name>.test.mjs` to match the project's `node:test` runner configured in `package.json` (documented exception to Angular's `*.spec.ts`).

## Test-Driven Development (TDD)

Follow the **Red → Green → Refactor** cycle strictly for every new feature and bug fix:

1. **Red:** Write a failing automated test first that specifies the expected behavior (or reproduces the bug).
2. **Green:** Write the minimal production code required to make the test pass.
3. **Refactor:** Clean up both production and test code (applying SOLID, Clean Code, and DRY) while keeping the entire test suite green.

- Test observable behavior rather than internal implementation details (e.g., user interactions and rendered output for components; inputs/outputs for hooks and domain logic).
- Mock external boundaries (network, native modules, storage), not the unit under test.

## Git Workflow (Semantic & Atomic Commits)

- **Commitlint + Husky installed:** Conventional Commits are enforced automatically via commitlint (`@commitlint/config-conventional` configured in `commitlint.config.cjs`) and a Husky `commit-msg` hook (`.husky/commit-msg`), installed by the `prepare` script on `npm install`. Invalid commit messages are rejected; fix the message instead of bypassing the hook with `--no-verify`. Validate the latest commit manually with `npm run lint:commit`.
- **Semantic commits are mandatory:** Every commit message must follow Conventional Commits `<type>(<optional-scope>): <short imperative summary>` and must pass commitlint. Never commit with a free-form or non-semantic message.
- **Imperative title:** The commit summary must always be written in the imperative present tense, in lowercase, with no trailing period (e.g. `add`, `fix`, `remove` — never `added`, `fixes`, `adding`).
  - Allowed types: `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `perf`, `chore`, `ci`, `build`.
  - Examples: `feat(auth): add biometric login hook`, `fix(router): prevent duplicate screen push`, `test(cart): cover empty state calculation`.
- **Atomic Commits:**
  - Each commit must represent **one single logical change** and be independently revertible.
  - Never mix refactoring, formatting, dependency updates, and feature/bug-fix work in the same commit.
  - Every commit must leave the repository in a clean, passing state (tests, lint, and typecheck green).
- **Fresh branch per change:** Every `feat`, `fix`, `chore`, or `ci` must be created and developed on a new branch from the up-to-date base branch — never commit these changes directly to `main`/`master`. Use the naming pattern `<type>/<short-kebab-description>` (e.g. `feat/biometric-login`, `fix/duplicate-route-push`, `chore/update-dependencies`, `ci/android-workflow`).

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, and `_layout.tsx` files define navigators.
- Keep all non-route code (components, hooks, services, utils, types) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

- Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required.
- Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise (substitute for bare `eas` in docs examples).
- Docs: https://docs.expo.dev/eas/index.md

## Expo & Native Rules

- If `ios/` and `android/` directories do not exist, they are generated via Continuous Native Generation (CNG). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, use a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Definition of Done

Before declaring any task complete, verify all of the following:

1. All unit/integration tests pass (`npm test` / `bun test`).
2. Prettier was run at the end of the fix (`npm run format` / `npm run format:check`) without manually altering the project's formatting.
3. Linting passes with zero errors (`npx expo lint`).
4. Typechecking passes with zero errors (`npx tsc --noEmit`).
5. Code follows DRY, SOLID, Clean Code, and the Angular naming/folder conventions above.
6. Changes are committed atomically using semantic Conventional Commits with an imperative-mood title accepted by commitlint/Husky.
7. Any `feat`, `fix`, `chore`, or `ci` work was done on its own new branch, not directly on `main`/`master`.
