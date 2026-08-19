import { Sparkles } from "lucide-react";
import type { SudokuGame } from "../hooks/use-sudoku-game";
import { DIFFICULTY_LABEL, formatTime } from "../lib/sudoku";

interface WinOverlayProps {
  game: SudokuGame;
  onNewGame: () => void;
}

export function WinOverlay({ game, onNewGame }: WinOverlayProps) {
  if (game.status !== "won") return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6 backdrop-blur-sm">
      <div className="glass-panel animate-rise w-full max-w-md rounded-3xl p-8 text-center">
        <p className="mb-2 flex items-center justify-center gap-2 text-xs tracking-[0.25em] text-accent uppercase">
          <Sparkles className="size-3.5" /> Solved
        </p>
        <p className="font-display text-6xl tabular-nums text-glow-cyan">
          {formatTime(game.seconds)}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {DIFFICULTY_LABEL[game.difficulty]} · {game.mistakes} mistakes · {game.hintsUsed} hints
        </p>

        {game.isNewBest && (
          <p className="mt-4 inline-block rounded-full border border-[color:var(--success)]/40 bg-[color:var(--success)]/10 px-4 py-1.5 text-sm font-medium text-[color:var(--success)]">
            New personal best
          </p>
        )}

        <button
          type="button"
          onClick={onNewGame}
          className="mt-7 w-full rounded-xl bg-primary py-3 font-medium text-primary-foreground transition-all hover:brightness-110 active:scale-[0.98]"
        >
          Play another
        </button>
      </div>
    </div>
  );
}
