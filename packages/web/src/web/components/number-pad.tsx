import { Eraser } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SudokuGame } from "../hooks/use-sudoku-game";

interface NumberPadProps {
  game: SudokuGame;
}

export function NumberPad({ game }: NumberPadProps) {
  const { counts, enter, erase, status } = game;
  const disabled = status !== "playing";

  return (
    <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
      {Array.from({ length: 9 }, (_, i) => i + 1).map((value) => {
        const remaining = counts[value];
        return (
          <button
            key={value}
            type="button"
            disabled={disabled || remaining <= 0}
            onClick={() => enter(value)}
            className={cn(
              "group relative flex h-14 items-center justify-center rounded-xl border border-white/10 bg-surface/70 font-display text-xl transition-all",
              "hover:border-primary/60 hover:bg-primary/15 hover:text-primary active:scale-95",
              "disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:bg-surface/70",
            )}
          >
            {value}
            <span className="absolute right-1.5 bottom-0.5 font-body text-[10px] text-muted-foreground">
              {remaining > 0 ? remaining : ""}
            </span>
          </button>
        );
      })}
      <button
        type="button"
        disabled={disabled}
        onClick={erase}
        aria-label="Erase cell"
        className={cn(
          "flex h-14 items-center justify-center rounded-xl border border-white/10 bg-surface/70 transition-all",
          "hover:border-accent/60 hover:bg-accent/15 hover:text-accent active:scale-95",
          "disabled:cursor-not-allowed disabled:opacity-35",
        )}
      >
        <Eraser className="size-5" />
      </button>
    </div>
  );
}
