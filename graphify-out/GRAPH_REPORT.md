# Graph Report - fit  (2026-12-11)

## Corpus Check
- 31 files · ~13,957 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 237 nodes · 635 edges · 11 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f15c5ff3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- workout/[id].tsx
- package.json
- getDatabase
- models.ts
- exerciseRepo.ts
- expo
- index.tsx
- useRestTimer.tsx
- ActiveWorkoutScreen
- scripts
- tsconfig.json

## God Nodes (most connected - your core abstractions)
1. `getDatabase()` - 25 edges
2. `react` - 19 edges
3. `react-native` - 19 edges
4. `GlassCard()` - 17 edges
5. `COLORS` - 17 edges
6. `ActiveWorkoutScreen()` - 15 edges
7. `GlassBackground()` - 15 edges
8. `RADIUS` - 13 edges
9. `expo` - 12 edges
10. `@expo/vector-icons` - 12 edges

## Surprising Connections (you probably didn't know these)
- `TabsLayout()` --calls--> `RestTimerBar()`  [EXTRACTED]
  src/app/(tabs)/_layout.tsx → src/components/workout/RestTimerBar.tsx
- `ExercisesScreen()` --calls--> `GlassBackground()`  [EXTRACTED]
  src/app/(tabs)/exercises.tsx → src/components/ui/GlassBackground.tsx
- `ExercisesScreen()` --calls--> `GlassButton()`  [EXTRACTED]
  src/app/(tabs)/exercises.tsx → src/components/ui/GlassButton.tsx
- `ExercisesScreen()` --calls--> `GlassCard()`  [EXTRACTED]
  src/app/(tabs)/exercises.tsx → src/components/ui/GlassCard.tsx
- `ExercisesScreen()` --calls--> `OneUIHeader()`  [EXTRACTED]
  src/app/(tabs)/exercises.tsx → src/components/ui/OneUIHeader.tsx

## Import Cycles
- None detected.

## Communities (11 total, 0 thin omitted)

### Community 0 - "workout/[id].tsx"
Cohesion: 0.15
Nodes (28): expo-router, @expo/vector-icons, react, react-native, react-native-safe-area-context, styles, styles, styles (+20 more)

### Community 1 - "package.json"
Cohesion: 0.07
Nodes (39): dependencies, expo@~58.1.2, expo-blur@~58.0.6, expo-constants@~58.0.16, expo-font@~58.0.12, expo-haptics@~58.0.8, expo-linear-gradient@~58.0.4, expo-linking@~58.0.17 (+31 more)

### Community 2 - "getDatabase"
Cohesion: 0.11
Nodes (18): RootLayout(), ExercisesScreen(), handleDelete(), handleSave(), WorkoutEditorScreen(), handleSave(), getDatabase(), runMigrations() (+10 more)

### Community 3 - "models.ts"
Cohesion: 0.11
Nodes (22): handleDelete(), toggleExpand(), handleDelete(), CompleteSessionInput, deleteSession(), getSessionDetail(), deleteWorkout(), WorkoutExerciseRow (+14 more)

### Community 4 - "exerciseRepo.ts"
Cohesion: 0.13
Nodes (18): TabsLayout(), ActiveExerciseBlock, ExerciseProgressChart(), ExerciseProgressChartProps, styles, RestTimerBar(), ExerciseRow, getExerciseStats() (+10 more)

### Community 5 - "expo"
Cohesion: 0.09
Nodes (22): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, package, permissions, predictiveBackGestureEnabled (+14 more)

### Community 6 - "index.tsx"
Cohesion: 0.25
Nodes (17): ExerciseDetailScreen(), styles, HistoryScreen(), HomeScreen(), styles, WorkoutsScreen(), GlassBackground(), GlassCard() (+9 more)

### Community 7 - "useRestTimer.tsx"
Cohesion: 0.25
Nodes (10): RestTimerContext, RestTimerContextValue, RestTimerProvider(), cancelScheduledNotification(), ensureNotificationPermission(), initializeNotifications(), REST_TIMER_CHANNEL_ID, scheduleRestFinishedNotification() (+2 more)

### Community 8 - "ActiveWorkoutScreen"
Cohesion: 0.20
Nodes (5): ActiveWorkoutScreen(), handleFinishWorkout(), parseWeight(), getLastSessionSetsForExercise(), saveCompletedSession()

### Community 9 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 10 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): expo/tsconfig.base, compilerOptions, paths, strict, extends

## Knowledge Gaps
- **1 isolated node(s):** `expo/tsconfig.base`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 80 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-native` connect `workout/[id].tsx` to `package.json`, `exerciseRepo.ts`, `index.tsx`, `useRestTimer.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06794871794871794 - nodes in this community are weakly interconnected._
- **Why does `react` connect `workout/[id].tsx` to `package.json`, `getDatabase`, `exerciseRepo.ts`, `index.tsx`, `useRestTimer.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `getDatabase` be split into smaller, more focused modules?**
  _Cohesion score 0.1076923076923077 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11333333333333333 - nodes in this community are weakly interconnected._