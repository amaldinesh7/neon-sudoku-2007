import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  findConflicts,
  generatePuzzle,
  isComplete,
  remainingCounts,
  type Difficulty,
  type Grid,
  type Puzzle,
} from "../lib/sudoku";
import { useStats } from "./use-stats";

export type GameStatus = "playing" | "paused" | "won";

export interface SudokuGame {
  difficulty: Difficulty;
  status: GameStatus;
  board: Grid;
  givens: boolean[];
  solution: Grid;
  selected: number | null;
  conflicts: Set<number>;
  wrong: Set<number>;
  hintedCells: Set<number>;
  counts: Record<number, number>;
  seconds: number;
  mistakes: number;
  hintsUsed: number;
  isNewBest: boolean;
  lastError: number | null;
  select: (index: number | null) => void;
  enter: (value: number) => void;
  erase: () => void;
  move: (dRow: number, dCol: number) => void;
  hint: () => void;
  togglePause: () => void;
  newGame: (difficulty?: Difficulty) => void;
}

export function useSudokuGame(initial: Difficulty = "medium") {
  const { stats, registerStart, registerWin, resetStats } = useStats();
  const [difficulty, setDifficulty] = useState<Difficulty>(initial);
  const [puzzle, setPuzzle] = useState<Puzzle>(() => generatePuzzle(initial));
  const [board, setBoard] = useState<Grid>(() => [...puzzle.puzzle]);
  const [selected, setSelected] = useState<number | null>(null);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [seconds, setSeconds] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintedCells, setHintedCells] = useState<Set<number>>(new Set());
  const [wrong, setWrong] = useState<Set<number>>(new Set());
  const [lastError, setLastError] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const startedRef = useRef(false);

  // Count the very first puzzle as played once.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    registerStart(initial);
  }, [initial, registerStart]);

  useEffect(() => {
    if (status !== "playing") return;
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [status]);

  const newGame = useCallback(
    (next?: Difficulty) => {
      const target = next ?? difficulty;
      const fresh = generatePuzzle(target);
      setDifficulty(target);
      setPuzzle(fresh);
      setBoard([...fresh.puzzle]);
      setSelected(null);
      setStatus("playing");
      setSeconds(0);
      setMistakes(0);
      setHintsUsed(0);
      setHintedCells(new Set());
      setWrong(new Set());
      setLastError(null);
      setIsNewBest(false);
      registerStart(target);
    },
    [difficulty, registerStart],
  );

  const finish = useCallback(
    (finalBoard: Grid) => {
      if (!isComplete(finalBoard, puzzle.solution)) return;
      setStatus("won");
      setIsNewBest(registerWin(difficulty, seconds));
    },
    [difficulty, puzzle.solution, registerWin, seconds],
  );

  const enter = useCallback(
    (value: number) => {
      if (status !== "playing" || selected === null) return;
      if (puzzle.givens[selected]) return;
      if (value < 1 || value > 9) return;

      setBoard((prev) => {
        const next = [...prev];
        next[selected] = prev[selected] === value ? 0 : value;
        const placed = next[selected];

        if (placed !== 0 && placed !== puzzle.solution[selected]) {
          setMistakes((count) => count + 1);
          setLastError(selected);
          setWrong((prevWrong) => new Set(prevWrong).add(selected));
        } else {
          setWrong((prevWrong) => {
            if (!prevWrong.has(selected)) return prevWrong;
            const cleared = new Set(prevWrong);
            cleared.delete(selected);
            return cleared;
          });
          if (placed !== 0) finish(next);
        }
        return next;
      });
    },
    [finish, puzzle.givens, puzzle.solution, selected, status],
  );

  const erase = useCallback(() => {
    if (status !== "playing" || selected === null) return;
    if (puzzle.givens[selected]) return;
    setBoard((prev) => {
      const next = [...prev];
      next[selected] = 0;
      return next;
    });
    setWrong((prev) => {
      if (!prev.has(selected)) return prev;
      const cleared = new Set(prev);
      cleared.delete(selected);
      return cleared;
    });
  }, [puzzle.givens, selected, status]);

  const hint = useCallback(() => {
    if (status !== "playing") return;
    const target =
      selected !== null && board[selected] !== puzzle.solution[selected]
        ? selected
        : board.findIndex((value, index) => value !== puzzle.solution[index]);
    if (target === -1 || target === undefined) return;

    const next = [...board];
    next[target] = puzzle.solution[target];
    setBoard(next);
    setSelected(target);
    setHintsUsed((count) => count + 1);
    setHintedCells((prev) => new Set(prev).add(target));
    setWrong((prev) => {
      if (!prev.has(target)) return prev;
      const cleared = new Set(prev);
      cleared.delete(target);
      return cleared;
    });
    finish(next);
  }, [board, finish, puzzle.solution, selected, status]);

  const move = useCallback(
    (dRow: number, dCol: number) => {
      setSelected((prev) => {
        if (prev === null) return 40;
        const row = Math.min(8, Math.max(0, Math.floor(prev / 9) + dRow));
        const col = Math.min(8, Math.max(0, (prev % 9) + dCol));
        return row * 9 + col;
      });
    },
    [],
  );

  const togglePause = useCallback(() => {
    setStatus((prev) => (prev === "playing" ? "paused" : prev === "paused" ? "playing" : prev));
  }, []);

  const conflicts = useMemo(() => findConflicts(board), [board]);
  const counts = useMemo(() => remainingCounts(board), [board]);

  // Clear the shake trigger shortly after a wrong entry.
  useEffect(() => {
    if (lastError === null) return;
    const id = window.setTimeout(() => setLastError(null), 600);
    return () => window.clearTimeout(id);
  }, [lastError]);

  const game: SudokuGame = {
    difficulty,
    status,
    board,
    givens: puzzle.givens,
    solution: puzzle.solution,
    selected,
    conflicts,
    wrong,
    hintedCells,
    counts,
    seconds,
    mistakes,
    hintsUsed,
    isNewBest,
    lastError,
    select: setSelected,
    enter,
    erase,
    move,
    hint,
    togglePause,
    newGame,
  };

  return { game, stats, resetStats };
}
