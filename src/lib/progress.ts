import type { PlayerProgress } from "./types";

const STORAGE_KEY = "gitquest-progress";

const defaultProgress: PlayerProgress = {
  currentLevel: 0,
  completedLevels: [],
  totalCommandsRun: 0,
  startedAt: new Date().toISOString(),
};

export function loadProgress(): PlayerProgress {
  if (typeof window === "undefined") return defaultProgress;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return { ...defaultProgress, startedAt: new Date().toISOString() };
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function isLevelUnlocked(
  progress: PlayerProgress,
  levelId: number
): boolean {
  if (levelId === 0) return true;
  return progress.completedLevels.includes(levelId - 1);
}

export function completeLevel(
  progress: PlayerProgress,
  levelId: number
): PlayerProgress {
  if (progress.completedLevels.includes(levelId)) return progress;
  return {
    ...progress,
    completedLevels: [...progress.completedLevels, levelId],
    currentLevel: Math.max(progress.currentLevel, levelId + 1),
  };
}

export function resetProgress(): PlayerProgress {
  const fresh = { ...defaultProgress, startedAt: new Date().toISOString() };
  saveProgress(fresh);
  return fresh;
}
