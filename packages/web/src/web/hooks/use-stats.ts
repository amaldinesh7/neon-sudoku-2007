import { useCallback, useState } from "react";
import { DIFFICULTIES, type Difficulty } from "../lib/sudoku";

const STORAGE_KEY = "neon-sudoku:stats:v1";

export interface DifficultyStats {
  bestTime: number | null;
  completed: number;
  played: number;
}

export type Stats = Record<Difficulty, DifficultyStats>;

const emptyStats = (): Stats =>
  DIFFICULTIES.reduce((acc, difficulty) => {
    acc[difficulty] = { bestTime: null, completed: 0, played: 0 };
    return acc;
  }, {} as Stats);

function readStats(): Stats {
  const base = emptyStats();
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<Stats>;
    for (const difficulty of DIFFICULTIES) {
      const entry = parsed[difficulty];
      if (!entry) continue;
      base[difficulty] = {
        bestTime: typeof entry.bestTime === "number" ? entry.bestTime : null,
        completed: typeof entry.completed === "number" ? entry.completed : 0,
        played: typeof entry.played === "number" ? entry.played : 0,
      };
    }
  } catch {
    return base;
  }
  return base;
}

function writeStats(stats: Stats) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // storage unavailable (private mode) — stats stay in memory only
  }
}

export function useStats() {
  const [stats, setStats] = useState<Stats>(readStats);

  const registerStart = useCallback((difficulty: Difficulty) => {
    setStats((prev) => {
      const next: Stats = {
        ...prev,
        [difficulty]: { ...prev[difficulty], played: prev[difficulty].played + 1 },
      };
      writeStats(next);
      return next;
    });
  }, []);

  /** Records a win and returns whether it beat the stored best time. */
  const registerWin = useCallback((difficulty: Difficulty, seconds: number) => {
    let isBest = false;
    setStats((prev) => {
      const entry = prev[difficulty];
      isBest = entry.bestTime === null || seconds < entry.bestTime;
      const next: Stats = {
        ...prev,
        [difficulty]: {
          played: entry.played,
          completed: entry.completed + 1,
          bestTime: isBest ? seconds : entry.bestTime,
        },
      };
      writeStats(next);
      return next;
    });
    return isBest;
  }, []);

  const resetStats = useCallback(() => {
    const next = emptyStats();
    writeStats(next);
    setStats(next);
  }, []);

  return { stats, registerStart, registerWin, resetStats };
}
