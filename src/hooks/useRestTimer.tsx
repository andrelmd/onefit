import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  cancelScheduledNotification,
  initializeNotifications,
  scheduleRestFinishedNotification,
} from '../services/notifications';
import { calculateRemainingFromEnd } from '../utils/timer';

interface RestTimerContextValue {
  isActive: boolean;
  isPaused: boolean;
  isFinishedBanner: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  progress: number;
  exerciseName: string | null;
  startTimer: (seconds?: number, exerciseName?: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  adjustTimer: (deltaSeconds: number) => void;
  stopTimer: () => void;
}

const RestTimerContext = createContext<RestTimerContextValue | null>(null);

export function RestTimerProvider({ children }: { children: React.ReactNode }) {
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFinishedBanner, setIsFinishedBanner] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(60);
  const [remainingSeconds, setRemainingSeconds] = useState(60);
  const [progress, setProgress] = useState(1);
  const [exerciseName, setExerciseName] = useState<string | null>(null);

  const endTimeMsRef = useRef<number | null>(null);
  const totalSecondsRef = useRef<number>(60);
  const exerciseNameRef = useRef<string | null>(null);
  const notificationIdRef = useRef<string | null>(null);
  const finishedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    initializeNotifications();
  }, []);

  const clearFinishedTimeout = useCallback(() => {
    if (finishedTimeoutRef.current) {
      clearTimeout(finishedTimeoutRef.current);
      finishedTimeoutRef.current = null;
    }
  }, []);

  const cancelCurrentNotification = useCallback(async () => {
    const id = notificationIdRef.current;
    notificationIdRef.current = null;
    await cancelScheduledNotification(id);
  }, []);

  const handleTimerReachedZero = useCallback(() => {
    endTimeMsRef.current = null;
    notificationIdRef.current = null;
    setIsActive(false);
    setIsPaused(false);
    setRemainingSeconds(0);
    setProgress(0);
    setIsFinishedBanner(true);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );

    clearFinishedTimeout();
    finishedTimeoutRef.current = setTimeout(() => {
      setIsFinishedBanner(false);
    }, 5000);
  }, [clearFinishedTimeout]);

  const syncTick = useCallback(() => {
    const endMs = endTimeMsRef.current;
    if (!endMs) return;

    const calc = calculateRemainingFromEnd(
      endMs,
      Date.now(),
      totalSecondsRef.current
    );

    if (calc.isFinished) {
      handleTimerReachedZero();
    } else {
      setRemainingSeconds(calc.remainingSeconds);
      setProgress(calc.progress);
    }
  }, [handleTimerReachedZero]);

  useEffect(() => {
    if (!isActive || isPaused) return;
    const interval = setInterval(syncTick, 250);
    return () => clearInterval(interval);
  }, [isActive, isPaused, syncTick]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && isActive && !isPaused) {
        syncTick();
      }
    });
    return () => sub.remove();
  }, [isActive, isPaused, syncTick]);

  const startTimer = useCallback(
    (seconds = 60, name?: string) => {
      clearFinishedTimeout();
      setIsFinishedBanner(false);

      const duration = Math.max(5, Math.round(seconds));
      const endMs = Date.now() + duration * 1000;

      endTimeMsRef.current = endMs;
      totalSecondsRef.current = duration;
      exerciseNameRef.current = name ?? null;

      setTotalSeconds(duration);
      setRemainingSeconds(duration);
      setProgress(1);
      setExerciseName(name ?? null);
      setIsPaused(false);
      setIsActive(true);

      cancelCurrentNotification().then(() => {
        scheduleRestFinishedNotification(endMs, name).then((id) => {
          notificationIdRef.current = id;
        });
      });
    },
    [cancelCurrentNotification, clearFinishedTimeout]
  );

  const pauseTimer = useCallback(() => {
    if (!isActive || isPaused || !endTimeMsRef.current) return;
    const calc = calculateRemainingFromEnd(
      endTimeMsRef.current,
      Date.now(),
      totalSecondsRef.current
    );
    endTimeMsRef.current = null;
    setRemainingSeconds(calc.remainingSeconds);
    setProgress(calc.progress);
    setIsPaused(true);
    cancelCurrentNotification();
  }, [cancelCurrentNotification, isActive, isPaused]);

  const resumeTimer = useCallback(() => {
    if (!isActive || !isPaused) return;
    const remaining = Math.max(1, remainingSeconds);
    const endMs = Date.now() + remaining * 1000;
    endTimeMsRef.current = endMs;
    setIsPaused(false);

    scheduleRestFinishedNotification(
      endMs,
      exerciseNameRef.current ?? undefined
    ).then((id) => {
      notificationIdRef.current = id;
    });
  }, [isActive, isPaused, remainingSeconds]);

  const adjustTimer = useCallback(
    (deltaSeconds: number) => {
      if (!isActive) return;

      if (isPaused) {
        const nextRemaining = Math.max(5, remainingSeconds + deltaSeconds);
        const nextTotal = Math.max(totalSecondsRef.current, nextRemaining);
        totalSecondsRef.current = nextTotal;
        setTotalSeconds(nextTotal);
        setRemainingSeconds(nextRemaining);
        setProgress(nextRemaining / nextTotal);
        return;
      }

      if (!endTimeMsRef.current) return;
      const currentRemainingMs = Math.max(0, endTimeMsRef.current - Date.now());
      const nextRemainingMs = currentRemainingMs + deltaSeconds * 1000;

      if (nextRemainingMs <= 0) {
        cancelCurrentNotification();
        handleTimerReachedZero();
        return;
      }

      const nextEndMs = Date.now() + nextRemainingMs;
      const nextRemainingSec = Math.ceil(nextRemainingMs / 1000);
      const nextTotal = Math.max(totalSecondsRef.current, nextRemainingSec);

      endTimeMsRef.current = nextEndMs;
      totalSecondsRef.current = nextTotal;
      setTotalSeconds(nextTotal);
      setRemainingSeconds(nextRemainingSec);
      setProgress(nextRemainingMs / (nextTotal * 1000));

      cancelCurrentNotification().then(() => {
        scheduleRestFinishedNotification(
          nextEndMs,
          exerciseNameRef.current ?? undefined
        ).then((id) => {
          notificationIdRef.current = id;
        });
      });
    },
    [
      cancelCurrentNotification,
      handleTimerReachedZero,
      isActive,
      isPaused,
      remainingSeconds,
    ]
  );

  const stopTimer = useCallback(() => {
    clearFinishedTimeout();
    endTimeMsRef.current = null;
    setIsActive(false);
    setIsPaused(false);
    setIsFinishedBanner(false);
    cancelCurrentNotification();
  }, [cancelCurrentNotification, clearFinishedTimeout]);

  return (
    <RestTimerContext.Provider
      value={{
        isActive,
        isPaused,
        isFinishedBanner,
        remainingSeconds,
        totalSeconds,
        progress,
        exerciseName,
        startTimer,
        pauseTimer,
        resumeTimer,
        adjustTimer,
        stopTimer,
      }}
    >
      {children}
    </RestTimerContext.Provider>
  );
}

export function useRestTimer(): RestTimerContextValue {
  const ctx = useContext(RestTimerContext);
  if (!ctx) {
    throw new Error('useRestTimer must be used within a RestTimerProvider');
  }
  return ctx;
}
