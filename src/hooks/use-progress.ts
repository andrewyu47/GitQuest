"use client";

import { useState, useCallback, useEffect } from "react";
import type { PlayerProgress } from "@/lib/types";
import {
  loadProgress,
  saveProgress,
  completeLevel,
  isLevelUnlocked,
  resetProgress,
} from "@/lib/progress";

export function useProgress() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setMounted(true);
  }, []);

  const complete = useCallback(
    (levelId: number) => {
      const updated = completeLevel(progress, levelId);
      setProgress(updated);
      saveProgress(updated);
    },
    [progress]
  );

  const reset = useCallback(() => {
    const fresh = resetProgress();
    setProgress(fresh);
  }, []);

  const isUnlocked = useCallback(
    (levelId: number) => isLevelUnlocked(progress, levelId),
    [progress]
  );

  const incrementCommands = useCallback(() => {
    const updated = {
      ...progress,
      totalCommandsRun: progress.totalCommandsRun + 1,
    };
    setProgress(updated);
    saveProgress(updated);
  }, [progress]);

  return { progress, complete, reset, isUnlocked, incrementCommands, mounted };
}
