import { cn } from "@/lib/utils";
import type { SudokuGame } from "../hooks/use-sudoku-game";
import { boxOf, colOf, rowOf } from "../lib/sudoku";

interface BoardProps {
  game: SudokuGame;
}

export function Board({ game }: BoardProps) {
  const { board, givens, selected, conflicts, wrong, hintedCells, status, select, lastError } = game;
  const selectedValue = selected !== null ? board[selected] : 0;

  return (
    <div className="relative">
      <div
        className={cn(
          "board-frame relative grid grid-cols-9 gap-px overflow-hidden rounded-2xl bg-white/10 p-px",
          status === "paused" && "blur-[6px]",
        )}
      >
        {board.map((value, index) => {
          const isGiven = givens[index];
          const isSelected = selected === index;
          const isPeer =
            selected !== null &&
            !isSelected &&
            (rowOf(index) === rowOf(selected) ||
              colOf(index) === colOf(selected) ||
              boxOf(index) === boxOf(selected));
          const isSameValue = value !== 0 && value === selectedValue && !isSelected;
          const isWrong = wrong.has(index);
          const isConflict = conflicts.has(index) && !isWrong;
          const isHinted = hintedCells.has(index);
          const row = rowOf(index);
          const col = colOf(index);

          return (
            <button
              key={index}
              type="button"
              onClick={() => select(index)}
              aria-label={`Row ${row + 1} column ${col + 1}${value ? `, value ${value}` : ", empty"}`}
              className={cn(
                "relative flex aspect-square items-center justify-center bg-[#0a1020] font-display text-xl transition-colors duration-150 select-none sm:text-2xl md:text-3xl",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/70",
                isPeer && "bg-[#101a30]",
                isSameValue && "bg-[#13233d]",
                isSelected && "bg-primary/20",
                col % 3 === 2 && col !== 8 && "mr-[2px]",
                row % 3 === 2 && row !== 8 && "mb-[2px]",
                isGiven ? "text-foreground/90" : "text-primary text-glow-cyan",
                isHinted && !isGiven && "text-accent text-glow-pink",
                isConflict && "text-destructive/80",
                isWrong && "bg-destructive/15 text-destructive",
                isWrong && lastError === index && "animate-shake",
              )}
            >
              {isSelected && (
                <span className="pointer-events-none absolute inset-0 ring-2 ring-primary/80 ring-inset" />
              )}
              {value !== 0 && (
                <span key={`${index}-${value}`} className="animate-pop">
                  {value}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {status === "paused" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-background/50">
          <p className="font-display text-2xl tracking-wide text-glow-cyan">Paused</p>
          <p className="text-sm text-muted-foreground">Hit resume or press space</p>
        </div>
      )}
    </div>
  );
}
