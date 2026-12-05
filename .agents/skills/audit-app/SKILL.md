---
name: audit-app
description: Audit the whole Music Timeline app (or one area of it) for bugs, data/filter inconsistencies, breaks of the CODE_STYLE.md and REVIEW.md rules, and UI/UX problems in light and dark theme at phone and desktop widths. Use when asked to go through the project, look for bugs or issues, check the catalog/filter logic, or review the UI/UX as a whole, not one diff (for a diff use /code-review).
---

A full pass over the app that ends in a ranked list of findings. It **finds and reports; it fixes nothing** unless the owner asks afterwards. All paths are relative to the repo root. It builds on the `run-app` skill (browser driver) and, when asked, `check-a11y`.

Work in this order: the cheap mechanical checks first, then the catalog/filter/swimlane logic, then code rules, then the UI in a real browser. Write down each finding as you go: `file:line`, what happens, how to reproduce it.

## 1. Baseline

```bash
yarn -s verify
```

Check for unused runtime dependencies (`CODE_STYLE.md`: a dependency needs a reason):

```bash
for dep in $(node -p "Object.keys(require('./package.json').dependencies).join(' ')"); do
  echo "$dep: $(grep -rlE "from '$dep|import\('$dep" src | wc -l)"
done
```

## 2. Catalog, filter, and swimlane logic

Catalog helpers, filtering, year grouping, and swimlane construction live in plain functions under `src/entities/music/lib/` and `src/features/timeline-filters/lib/`:

- `buildAlbumEntries`, `getArtistMap`, `getRelatedArtistSet`, `getAllLabels`, `getAllMovements` (`src/entities/music/lib/catalog.ts`): check for duplicate album keys, dangling `relatedArtistIds`, out-of-range years outside `MIN_YEAR..MAX_YEAR`, or missing metadata.
- `filterAlbumEntries`, `countActiveFilters`, `getVisibleYears`, `groupEntriesByYear`, `buildSwimlanes` (`src/features/timeline-filters/lib/filterEntries.ts`): check empty results, combined filters (genre + instrument + label + artist + movement + search + year range), case-insensitive search with whitespace/special characters, and inverted year bounds.
- **Saved data**: every key persisted through `src/shared/lib/storage.ts` (`music-timeline:theme`, etc.) must validate values read back before using them so damaged `localStorage` data falls back cleanly.

## 3. Code rules: `CODE_STYLE.md` and `REVIEW.md`

**Read both files first**: they are the source of truth. The 🤖 rules are already covered by `yarn verify` in step 1. From `REVIEW.md`, skip items that belong to another stack (server endpoints, MUI, CRUD, `.po` files, `yarn translate`, `yarn ci:check`) and note that in the report.

Run the mechanical rule search:

```bash
bash .agents/skills/audit-app/check-rules.sh > "$TMPDIR/rules.txt"
```

Each block is one rule, with candidates as `file:line`; an empty block passed. **A candidate is not a finding until you have read it**:

| Block                            | Counts as a finding when…                                                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Naming: abbreviations, booleans  | a name is abbreviated (`Btn`, `Prev`, `Idx`), or a boolean reads as a thing instead of a fact (`isSelected`, `hasActiveFilters`) |
| `as` casts                       | no check on the same line or the line above proves it; worst when reading `localStorage` or external data                        |
| Bare numbers                     | a limit, delay, or size with a meaning that should be a named constant                                                           |
| Promises without `void`          | a call returns a promise and nothing awaits, returns, or chains it                                                               |
| Saved values without a check     | a damaged or unexpected `localStorage` value would break rendering or state                                                      |
| `eslint-disable`                 | no reason on the same line, or silenced `react-hooks/exhaustive-deps`                                                            |
| Styles                           | hardcoded colours outside `src/app/styles.css` variables, animations without `prefers-reduced-motion`, or unused CSS classes     |
| Dependencies                     | non-exact versions (`^` or `~`) in `package.json`                                                                                |
| REVIEW: duplicated helpers, URLs | the same helper duplicated across slices; user data in a URL without `encodeURIComponent`                                        |

Then read `src/` layer by layer for rules no search can judge:

- **React**: one main component per file; state that could be computed from props or other state; effect cleanups for timers/listeners; no side effects inside `setState((previous) => …)` updaters.
- **Comments**: no redundant comments on self-explanatory code; existing comments are accurate and explain _why_, not _what_.
- **FSD**: imports cross slice boundaries only via `index.ts` and `@/` aliases.

## 4. UI and UX in the browser

Start the dev server as in `run-app` (`yarn dev --port 5173 --strictPort`; if 5173 is taken, use 5174 with `BASE_URL=http://localhost:5174`).

Take screenshots in both light and dark themes at phone width (390 px) and desktop width (1280 px):

- Default chronological view (`Year`) and swimlane views (`Genre`, `Instrument`, `Label`, `Artist`)
- Horizontal and vertical orientations
- Active filter combinations and the empty no-match state
- Opening an album in `DetailDrawer`, clicking related artists/filters, and closing with `Escape`
- Hover/focus tooltips via `TooltipLayer`

**Look at every screenshot** with Read, and note:

- horizontal overflow or cramped controls on 390 px phones;
- unreadable or low-contrast text/borders in either light or dark theme;
- empty/no-match states that don't offer a clear recovery action;
- keyboard navigation (`Tab`, `Enter`, `Escape`) and focus visibility.

Accessibility has its own skill: run `check-a11y` too when asked, or mention it.

Stop the server at the end: `lsof -ti:5173 -sTCP:LISTEN | xargs kill` (only the port you started).

## Report

In the owner's language. Group findings by severity, most severe first:

1. **Functional bugs**: wrong filtering, broken swimlanes, drawer/selection bugs, broken state persistence;
2. **UX and design**: layout issues at 390 px or desktop, theme contrast problems, confusing controls, keyboard gaps;
3. **Code rules and docs**: `CODE_STYLE.md` and `REVIEW.md` breaks (grouped by rule), unused dependencies, stale comments or README lines, and which `REVIEW.md` items were skipped as not fitting this stack.

Each finding: one line saying what is wrong, the `[file:line](path#Lline)` link, how to reproduce it, and the likely fix in a few words. Say plainly which findings were confirmed in the browser and which came from reading only. Keep it short and don't fix anything until the owner picks what to fix.
