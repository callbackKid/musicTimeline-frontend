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

Review Knip findings and dependency changes. Inspect the cost and actual use of new runtime dependencies.

## 2. Catalog, filter, and swimlane logic

Start with the three archive checklists in `../code-review/SKILL.md`. Trace the default Academic route, jazz region selection, history restoration and lazy section imports. Use the following additional checks for Japanese jazz.

Catalog helpers, filtering, year grouping, and swimlane construction live in plain functions under `src/entities/music/lib/` and `src/features/timeline-filters/lib/`:

- `buildAlbumEntries`, `getArtistMap`, `getRelatedArtistSet`, `getAllLabels`, `getAllMovements` (`src/entities/music/lib/catalog.ts`): check for duplicate album keys, dangling `relatedArtistIds`, out-of-range years outside `MIN_YEAR..MAX_YEAR`, or missing metadata.
- `filterAlbumEntries`, `countActiveFilters`, `getVisibleYears`, `groupEntriesByYear`, `buildSwimlanes` (`src/features/timeline-filters/lib/filterEntries.ts`): check empty results, combined filters (genre + instrument + label + artist + movement + search + year range), case-insensitive search with whitespace/special characters, and inverted year bounds.
- **Saved data**: every key persisted through `src/shared/lib/storage.ts` (`music-timeline:theme`, etc.) must validate values read back before using them so damaged `localStorage` data falls back cleanly.

## 3. Code rules: `CODE_STYLE.md` and `REVIEW.md`

Read both files first. The mechanical scan includes the three catalogs. Use the Node version from `.nvmrc` for direct imports of the TypeScript data modules.

Run the mechanical rule search:

```bash
bash .agents/skills/audit-app/check-rules.sh > "$TMPDIR/rules.txt"
```

Read each candidate in context. The catalog scan reports stable IDs. Locate their declarations in `src/entities` and distinguish missing references from intentional historical associations. An empty section only means the scan found no candidates.

| Block                            | Counts as a finding when…                                                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Naming: abbreviations, booleans  | a name is abbreviated (`Btn`, `Prev`, `Idx`), or a boolean reads as a thing instead of a fact (`isSelected`, `hasActiveFilters`) |
| Catalog references               | an ID is duplicated, a reference or lane is missing, a period is inverted or lineage goes backwards                              |
| Bare numbers                     | a limit, delay, or size with a meaning that should be a named constant                                                           |
| External links                   | a destination accepts arbitrary URLs or a new tab lacks the required rel attributes                                              |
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

Only use the browser when the owner has delegated that work under `AGENTS.md`. Otherwise record the visual checks as pending. Start the dev server as in `run-app`.

Take screenshots in both light and dark themes at phone width (390 px) and desktop width (1280 px):

- Academic Music branches, works, composer dossiers and shared work URLs
- American Jazz style filters, recording selection and the musician dossier
- Japanese Jazz branches, chronological view (`Year`) and swimlane views (`Genre`, `Instrument`, `Label`, `Artist`)
- Horizontal and vertical orientations
- Active filter combinations and the empty no-match state
- Opening an album in `DetailDrawer`, clicking related artists/filters, and closing with `Escape`
- Hover/focus tooltips via `TooltipLayer`

Use the scenario inventory in [check-a11y](../check-a11y/all-pages.steps) when reviewing browser evidence. Inspect screenshots for these issues.

- horizontal overflow or cramped controls on 390 px phones;
- unreadable or low-contrast text/borders in either light or dark theme;
- empty/no-match states that don't offer a clear recovery action;
- keyboard navigation (`Tab`, `Enter`, `Escape`) and focus visibility.

Accessibility has its own skill: run `check-a11y` too when asked, or mention it.

Stop only the server process started for this review.

## Report

In the owner's language. Group findings by severity, most severe first:

1. **Functional bugs**: wrong filtering, broken swimlanes, drawer/selection bugs, broken state persistence;
2. **UX and design**: layout issues at 390 px or desktop, theme contrast problems, confusing controls, keyboard gaps;
3. **Code rules and docs**: `CODE_STYLE.md` and `REVIEW.md` breaks (grouped by rule), unused dependencies, stale comments or README lines, and which `REVIEW.md` items were skipped as not fitting this stack.

Each finding: one line saying what is wrong, the `[file:line](path#Lline)` link, how to reproduce it, and the likely fix in a few words. Say plainly which findings were confirmed in the browser and which came from reading only. Keep it short and don't fix anything until the owner picks what to fix.
