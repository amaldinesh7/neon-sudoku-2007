import { useCallback, useEffect, useState } from "react";
import { Grid3x3, Keyboard } from "lucide-react";
import { Board } from "../components/board";
import { GameHud } from "../components/game-hud";
import { NumberPad } from "../components/number-pad";
import { StatsPanel } from "../components/stats-panel";
import { WinOverlay } from "../components/win-overlay";
import { useSudokuGame } from "../hooks/use-sudoku-game";
import { DIFFICULTY_LABEL, type Difficulty } from "../lib/sudoku";

function Index() {
  const { game, stats, resetStats } = useSudokuGame("medium");
  const [generating, setGenerating] = useState(false);

  // Generating a puzzle is synchronous and blocking, so yield a frame first
  // to let the "Generating" state paint.
  const startGame = useCallback(
    (difficulty?: Difficulty) => {
      setGenerating(true);
      window.setTimeout(() => {
        game.newGame(difficulty);
        setGenerating(false);
      }, 30);
    },
    [game],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const { key } = event;

      if (key >= "1" && key <= "9") {
        game.enter(Number(key));
      } else if (key === "Backspace" || key === "Delete" || key === "0") {
        game.erase();
      } else if (key === "ArrowUp") {
        game.move(-1, 0);
      } else if (key === "ArrowDown") {
        game.move(1, 0);
      } else if (key === "ArrowLeft") {
        game.move(0, -1);
      } else if (key === "ArrowRight") {
        game.move(0, 1);
      } else if (key === " ") {
        game.togglePause();
      } else if (key.toLowerCase() === "h") {
        game.hint();
      } else {
        return;
      }
      event.preventDefault();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [game]);

  return (
    <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-14">
      <header className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[11px] tracking-[0.35em] text-accent uppercase">
            <Grid3x3 className="size-3.5" /> Nine by nine
          </p>
          <h1 className="mt-1 font-display text-4xl leading-none tracking-tight sm:text-6xl">
            <span className="text-glow-cyan">NEON</span>{" "}
            <span className="text-muted-foreground">SUDOKU</span>
          </h1>
        </div>
        <p className="max-w-xs text-sm text-muted-foreground">
          Fresh puzzle every game, one guaranteed solution.{" "}
          <span className="text-foreground/80">{DIFFICULTY_LABEL[game.difficulty]}</span> board
          loaded.
        </p>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="animate-rise space-y-5" style={{ animationDelay: "80ms" }}>
          <div className="mx-auto w-full max-w-xl">
            <Board game={game} />
          </div>
          <div className="mx-auto w-full max-w-xl">
            <NumberPad game={game} />
          </div>
        </div>

        <aside className="animate-rise space-y-5" style={{ animationDelay: "160ms" }}>
          <GameHud game={game} onNewGame={startGame} generating={generating} />
          <StatsPanel stats={stats} onReset={resetStats} />
          <div className="glass-panel rounded-2xl p-5 text-xs leading-relaxed text-muted-foreground">
            <p className="mb-2 flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase">
              <Keyboard className="size-3.5" /> Shortcuts
            </p>
            <p>
              <span className="text-foreground">1-9</span> place ·{" "}
              <span className="text-foreground">0 / ⌫</span> erase ·{" "}
              <span className="text-foreground">arrows</span> move ·{" "}
              <span className="text-foreground">H</span> hint ·{" "}
              <span className="text-foreground">space</span> pause
            </p>
          </div>
        </aside>
      </div>

      <WinOverlay game={game} onNewGame={() => startGame()} />
    </main>
  );
}

export default Index;
