export type Grid = number[]; // 81 cells, 0 = empty
export type Difficulty = "easy" | "medium" | "hard" | "expert";

export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard", "expert"];

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  expert: "Expert",
};

/** Target number of remaining clues per difficulty. */
const TARGET_CLUES: Record<Difficulty, number> = {
  easy: 44,
  medium: 36,
  hard: 30,
  expert: 25,
};

export const ROWS = 9;
export const COLS = 9;

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function rowOf(index: number): number {
  return Math.floor(index / 9);
}

export function colOf(index: number): number {
  return index % 9;
}

export function boxOf(index: number): number {
  return Math.floor(rowOf(index) / 3) * 3 + Math.floor(colOf(index) / 3);
}

/** Pre-computed peers (same row, column or box) for every cell. */
export const PEERS: number[][] = Array.from({ length: 81 }, (_, index) => {
  const peers: number[] = [];
  for (let other = 0; other < 81; other++) {
    if (other === index) continue;
    if (
      rowOf(other) === rowOf(index) ||
      colOf(other) === colOf(index) ||
      boxOf(other) === boxOf(index)
    ) {
      peers.push(other);
    }
  }
  return peers;
});

export function isValidPlacement(grid: Grid, index: number, value: number): boolean {
  for (const peer of PEERS[index]) {
    if (grid[peer] === value) return false;
  }
  return true;
}

function candidatesFor(grid: Grid, index: number): number[] {
  const used = new Set<number>();
  for (const peer of PEERS[index]) {
    if (grid[peer] !== 0) used.add(grid[peer]);
  }
  const options: number[] = [];
  for (let value = 1; value <= 9; value++) {
    if (!used.has(value)) options.push(value);
  }
  return options;
}

/** Cell with the fewest candidates (minimum remaining values heuristic). */
function pickCell(grid: Grid): { index: number; options: number[] } | null {
  let best: { index: number; options: number[] } | null = null;
  for (let index = 0; index < 81; index++) {
    if (grid[index] !== 0) continue;
    const options = candidatesFor(grid, index);
    if (options.length === 0) return { index, options };
    if (!best || options.length < best.options.length) {
      best = { index, options };
      if (options.length === 1) break;
    }
  }
  return best;
}

/** Counts solutions, stopping as soon as `limit` is reached. */
export function countSolutions(grid: Grid, limit = 2): number {
  const work = [...grid];
  let found = 0;

  const walk = (): void => {
    if (found >= limit) return;
    const cell = pickCell(work);
    if (!cell) {
      found++;
      return;
    }
    if (cell.options.length === 0) return;
    for (const value of cell.options) {
      work[cell.index] = value;
      walk();
      work[cell.index] = 0;
      if (found >= limit) return;
    }
  };

  walk();
  return found;
}

export function solve(grid: Grid): Grid | null {
  const work = [...grid];

  const walk = (): boolean => {
    const cell = pickCell(work);
    if (!cell) return true;
    if (cell.options.length === 0) return false;
    for (const value of cell.options) {
      work[cell.index] = value;
      if (walk()) return true;
      work[cell.index] = 0;
    }
    return false;
  };

  return walk() ? work : null;
}

/** Builds a random complete, valid grid. */
export function generateSolution(): Grid {
  const grid: Grid = Array.from({ length: 81 }, () => 0);

  const walk = (): boolean => {
    const cell = pickCell(grid);
    if (!cell) return true;
    if (cell.options.length === 0) return false;
    for (const value of shuffle(cell.options)) {
      grid[cell.index] = value;
      if (walk()) return true;
      grid[cell.index] = 0;
    }
    return false;
  };

  walk();
  return grid;
}

export interface Puzzle {
  puzzle: Grid;
  solution: Grid;
  difficulty: Difficulty;
  givens: boolean[];
}

/**
 * Generates a puzzle with exactly one solution by carving cells out of a full
 * grid in symmetric pairs, keeping uniqueness at every step.
 */
export function generatePuzzle(difficulty: Difficulty): Puzzle {
  const solution = generateSolution();
  const puzzle = [...solution];
  const targetClues = TARGET_CLUES[difficulty];
  let clues = 81;

  for (const index of shuffle(Array.from({ length: 81 }, (_, i) => i))) {
    if (clues <= targetClues) break;
    const mirror = 80 - index;
    const pair = mirror === index ? [index] : [index, mirror];
    if (pair.every((cell) => puzzle[cell] === 0)) continue;

    const removed = pair.map((cell) => puzzle[cell]);
    pair.forEach((cell) => {
      puzzle[cell] = 0;
    });

    if (countSolutions(puzzle, 2) === 1) {
      clues -= pair.filter((_, i) => removed[i] !== 0).length;
    } else {
      pair.forEach((cell, i) => {
        puzzle[cell] = removed[i];
      });
    }
  }

  return {
    puzzle,
    solution,
    difficulty,
    givens: puzzle.map((value) => value !== 0),
  };
}

/** Cells that clash with another filled cell of the same value. */
export function findConflicts(grid: Grid): Set<number> {
  const conflicts = new Set<number>();
  for (let index = 0; index < 81; index++) {
    const value = grid[index];
    if (value === 0) continue;
    for (const peer of PEERS[index]) {
      if (grid[peer] === value) {
        conflicts.add(index);
        conflicts.add(peer);
      }
    }
  }
  return conflicts;
}

export function remainingCounts(grid: Grid): Record<number, number> {
  const counts: Record<number, number> = {};
  for (let value = 1; value <= 9; value++) counts[value] = 9;
  for (const value of grid) {
    if (value >= 1 && value <= 9) counts[value] -= 1;
  }
  return counts;
}

export function isComplete(grid: Grid, solution: Grid): boolean {
  return grid.every((value, index) => value !== 0 && value === solution[index]);
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
