import { Lightbulb, Pause, Play, RotateCcw, Timer, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SudokuGame } from "../hooks/use-sudoku-game";
import { DIFFICULTIES, DIFFICULTY_LABEL, formatTime } from "../lib/sudoku";

interface GameHudProps {
  game: SudokuGame;
  onNewGame: (difficulty?: (typeof DIFFICULTIES)[number]) => void;
  generating: boolean;
}

export function GameHud({ game, onNewGame, generating }: GameHudProps) {
  const { seconds, status, mistakes, hintsUsed, difficulty, togglePause, hint } = game;

  return (
    <div className="glass-panel flex flex-col gap-5 rounded-2xl p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-xs tracking-[0.2em] text-muted-foreground uppercase">
            <Timer className="size-3.5" /> Time
          </p>
          <p className="font-display text-4xl tabular-nums text-glow-cyan">{formatTime(seconds)}</p>
        </div>
        <button
          type="button"
          onClick={togglePause}
          disabled={status === "won"}
          aria-label={status === "paused" ? "Resume" : "Pause"}
          className="flex size-11 items-center justify-center rounded-xl border border-white/10 bg-surface/70 transition-all hover:border-primary/60 hover:text-primary active:scale-95 disabled:opacity-35"
        >
          {status === "paused" ? <Play className="size-5" /> : <Pause className="size-5" />}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/8 bg-surface/50 px-3 py-2">
          <p className="flex items-center gap-1.5 text-[11px] tracking-wider text-muted-foreground uppercase">
            <TriangleAlert className="size-3" /> Mistakes
          </p>
          <p className="font-display text-xl">{mistakes}</p>
        </div>
        <div className="rounded-xl border border-white/8 bg-surface/50 px-3 py-2">
          <p className="flex items-center gap-1.5 text-[11px] tracking-wider text-muted-foreground uppercase">
            <Lightbulb className="size-3" /> Hints
          </p>
          <p className="font-display text-xl">{hintsUsed}</p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[11px] tracking-[0.2em] text-muted-foreground uppercase">Difficulty</p>
        <div className="grid grid-cols-2 gap-2">
          {DIFFICULTIES.map((level) => (
            <button
              key={level}
              type="button"
              disabled={generating}
              onClick={() => onNewGame(level)}
              className={cn(
                "rounded-xl border px-3 py-2 text-sm font-medium transition-all active:scale-95",
                level === difficulty
                  ? "border-primary/70 bg-primary/15 text-primary"
                  : "border-white/10 bg-surface/50 text-muted-foreground hover:border-white/25 hover:text-foreground",
                generating && "cursor-wait opacity-60",
              )}
            >
              {DIFFICULTY_LABEL[level]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={hint}
          disabled={status !== "playing"}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent/12 px-4 py-2.5 text-sm font-medium text-accent transition-all hover:bg-accent/20 active:scale-95 disabled:opacity-35"
        >
          <Lightbulb className="size-4" /> Hint
        </button>
        <button
          type="button"
          onClick={() => onNewGame()}
          disabled={generating}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/12 bg-surface/70 px-4 py-2.5 text-sm font-medium transition-all hover:border-primary/60 hover:text-primary active:scale-95 disabled:cursor-wait disabled:opacity-60"
        >
          <RotateCcw className={cn("size-4", generating && "animate-spin")} />
          {generating ? "Generating" : "New game"}
        </button>
      </div>
    </div>
  );
}
