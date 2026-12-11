# Graph Report - src  (2026-12-11)

## Corpus Check
- 27 files · ~13,433 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 168 nodes · 538 edges · 7 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `226476c1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- exercises.tsx
- editor.tsx
- exerciseRepo.ts
- index.tsx
- workout/[id].tsx
- useRestTimer.tsx
- models.ts

## God Nodes (most connected - your core abstractions)
1. `getDatabase()` - 25 edges
2. `GlassCard()` - 17 edges
3. `COLORS` - 17 edges
4. `ActiveWorkoutScreen()` - 15 edges
5. `GlassBackground()` - 15 edges
6. `RADIUS` - 13 edges
7. `ExercisesScreen()` - 12 edges
8. `HomeScreen()` - 12 edges
9. `GlassButton()` - 12 edges
10. `WorkoutEditorScreen()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `TabsLayout()` --calls--> `RestTimerBar()`  [EXTRACTED]
  src/app/(tabs)/_layout.tsx → src/components/workout/RestTimerBar.tsx
- `ExercisesScreen()` --calls--> `GlassButton()`  [EXTRACTED]
  src/app/(tabs)/exercises.tsx → src/components/ui/GlassButton.tsx
- `ExercisesScreen()` --calls--> `listExercises()`  [EXTRACTED]
  src/app/(tabs)/exercises.tsx → src/db/repositories/exerciseRepo.ts
- `HomeScreen()` --calls--> `GlassButton()`  [EXTRACTED]
  src/app/(tabs)/index.tsx → src/components/ui/GlassButton.tsx
- `WorkoutsScreen()` --calls--> `GlassButton()`  [EXTRACTED]
  src/app/(tabs)/workouts.tsx → src/components/ui/GlassButton.tsx

## Import Cycles
- None detected.

## Communities (7 total, 0 thin omitted)

### Community 0 - "exercises.tsx"
Cohesion: 0.15
Nodes (19): styles, styles, styles, styles, GlassBackgroundProps, styles, ButtonVariant, GlassButtonProps (+11 more)

### Community 1 - "editor.tsx"
Cohesion: 0.11
Nodes (19): handleDelete(), DraftWorkoutExercise, styles, WorkoutEditorScreen(), handleSave(), GlassButton(), getDatabase(), runMigrations() (+11 more)

### Community 2 - "exerciseRepo.ts"
Cohesion: 0.13
Nodes (19): handleDelete(), handleSave(), ExerciseProgressChart(), ExerciseProgressChartProps, styles, createExercise(), deleteExercise(), ExerciseRow (+11 more)

### Community 3 - "index.tsx"
Cohesion: 0.21
Nodes (17): ExerciseDetailScreen(), ExercisesScreen(), HistoryScreen(), HomeScreen(), styles, WorkoutsScreen(), GlassBackground(), GlassCard() (+9 more)

### Community 4 - "workout/[id].tsx"
Cohesion: 0.13
Nodes (12): TabsLayout(), ActiveExerciseBlock, ActiveWorkoutScreen(), handleFinishWorkout(), parseWeight(), styles, RestTimerBar(), getLastSessionSetsForExercise() (+4 more)

### Community 5 - "useRestTimer.tsx"
Cohesion: 0.19
Nodes (11): RootLayout(), RestTimerContext, RestTimerContextValue, RestTimerProvider(), cancelScheduledNotification(), ensureNotificationPermission(), initializeNotifications(), REST_TIMER_CHANNEL_ID (+3 more)

### Community 6 - "models.ts"
Cohesion: 0.15
Nodes (16): handleDelete(), toggleExpand(), CompleteSessionInput, deleteSession(), getSessionDetail(), DashboardSummary, Exercise, ExerciseInput (+8 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ActiveWorkoutScreen()` connect `workout/[id].tsx` to `editor.tsx`, `index.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `editor.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Why does `getDatabase()` connect `editor.tsx` to `exerciseRepo.ts`, `index.tsx`, `workout/[id].tsx`, `useRestTimer.tsx`, `models.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `exerciseRepo.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13438735177865613 - nodes in this community are weakly interconnected._
- **Why does `WorkoutEditorScreen()` connect `editor.tsx` to `index.tsx`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `workout/[id].tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12857142857142856 - nodes in this community are weakly interconnected._