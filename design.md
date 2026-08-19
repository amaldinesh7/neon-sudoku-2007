# Neon Sudoku — Design

A single-page Sudoku game for the web (managed template, web-only). Dark "neon terminal" direction: near-black layered background, cyan/magenta glow accents, monospaced techy numerals. Core job: generate a fair puzzle at the chosen difficulty and let the player solve it fast, with a timer, hints and live mistake checking. All logic runs client-side; stats persist in `localStorage`.

## Brand & Colors

CSS variables in `packages/web/src/web/styles.css` (dark-only, no light theme).

| Token | Value | Use |
|-------|-------|-----|
| background | #05070d | Page background (with radial glow mesh + grid texture) |
| card | #0a0f1c | Board frame, panels |
| surface | #10182b | Cell background, buttons |
| foreground | #e8ecf8 | Primary text, given digits |
| mutedForeground | #7b88a8 | Labels, secondary text |
| primary (cyan) | #22d3ee | Player-entered digits, selection, active states, glow |
| accent (magenta) | #f472b6 | Highlights, hints, headings accent |
| success (lime) | #a3e635 | Solved state, best-time badges |
| destructive | #fb5c6b | Wrong digit / conflict |
| border | rgba(255,255,255,0.08) | Thin cell lines |
| borderStrong | rgba(34,211,238,0.35) | 3x3 box separators |

## Typography

- Display / numerals: **Chakra Petch** (600/700) — headings, board digits, timer.
- Body / UI: **Poppins** (400/500) — labels, buttons, copy.
- Loaded from Google Fonts in `packages/web/index.html`; families exposed as `--font-display` / `--font-body`.

## Layout

- Desktop: asymmetric two-column — board (left, dominant) + control rail (right: timer, difficulty, hints, stats).
- Mobile: single column, board first, number pad below, stats collapsed at the bottom.
- Board: 9x9 CSS grid, square cells, thin hairlines with brighter cyan 3x3 separators, outer frame glow.

## Components

- `pages/index.tsx` — page shell, background mesh, layout, keyboard listener.
- `components/board.tsx` — grid, cell states (given / entered / selected / peer-highlight / same-digit / wrong / hinted).
- `components/number-pad.tsx` — 1-9 pad with remaining counts + erase.
- `components/game-hud.tsx` — timer, pause/resume, difficulty picker, new game, hint button, mistakes counter.
- `components/stats-panel.tsx` — best time + games completed per difficulty (localStorage).
- `components/win-overlay.tsx` — completion time, "new best" badge, play-again actions.
- `lib/sudoku.ts` — solution generator, unique-solution puzzle carver, solver, conflict/peer helpers.
- `hooks/use-sudoku-game.ts` — game state machine (board, selection, timer, hints, mistakes, persistence).
- `hooks/use-stats.ts` — localStorage-backed stats.

## Key User Flows

1. Open → puzzle generated at Medium → click/tap a cell → type or tap a digit → wrong entries flash red immediately, conflicts underline peers → board completes → win overlay with time and best-time badge.
2. Change difficulty → confirmless new puzzle, timer resets.
3. Stuck → Hint fills the selected (or a random empty) cell with the correct digit and increments the hint count.

## Architecture

No API or database: puzzles are generated in the browser, stats live in `localStorage` (`neon-sudoku:stats:v1`). The template's ping route stays untouched.
