import { Trash2, Trophy } from "lucide-react";
import type { Stats } from "../hooks/use-stats";
import { DIFFICULTIES, DIFFICULTY_LABEL, formatTime } from "../lib/sudoku";

interface StatsPanelProps {
  stats: Stats;
  onReset: () => void;
}

export function StatsPanel({ stats, onReset }: StatsPanelProps) {
  const hasAny = DIFFICULTIES.some((level) => stats[level].completed > 0);

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-2 text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
          <Trophy className="size-3.5" /> Best times
        </p>
        {hasAny && (
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset stats"
            className="text-muted-foreground transition-colors hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </button>
        )}
      </div>

      <ul className="space-y-1.5">
        {DIFFICULTIES.map((level) => {
          const entry = stats[level];
          return (
            <li
              key={level}
              className="flex items-center justify-between rounded-lg px-2 py-1.5 odd:bg-white/[0.03]"
            >
              <span className="text-sm text-muted-foreground">{DIFFICULTY_LABEL[level]}</span>
              <span className="flex items-baseline gap-2">
                <span className="font-display tabular-nums">
                  {entry.bestTime === null ? "--:--" : formatTime(entry.bestTime)}
                </span>
                <span className="text-[11px] text-muted-foreground">{entry.completed} solved</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
