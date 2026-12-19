---
name: check-a11y
description: Check accessibility (a11y) of the Music Timeline UI — every timeline view, filter state, and the detail drawer — with axe-core in a real browser in light and dark theme, plus a review of the code against the Accessibility rules in CODE_STYLE.md. Use when asked to check accessibility, a11y, contrast, screen reader support, labels or keyboard use, or before shipping a UI change.
---

Use section 2 for static review. The owner runs the browser scenarios unless they explicitly delegate execution. All paths are relative to the repository root.

## Setup (once per machine)

The same cache folder as the `run-app` skill, with `axe-core` added:

```bash
npm install --prefix ~/.cache/musictimeline-playwright --no-save --silent playwright-core@1.48.2 axe-core@4.10.2
```

## 1. Automated check (axe-core)

Start the dev server as in the `run-app` skill (`yarn dev --port 5173 --strictPort` as a background task, then wait for `curl -sf http://localhost:5173/`).

The [scenario file](all-pages.steps) starts each block with its own URL. Run both widths in both themes. A failed step skips the rest of its block. Compare completed scan names with the `a11y` lines before reporting coverage.

- Academic Music includes both zoom axes, movement and composer expansion, timeline and card views, shared work URLs, invalid paths, the composer dossier and empty filters.
- American Jazz includes switching archives, selecting multiple styles, expanding a musician, inspecting a recording and resetting a failed search.
- Japanese Jazz includes the genre graph, album drawer, editing and rejecting an invalid recording link, both chronological layouts, all four swimlane types, reversed year bounds and an older shared URL.

```bash
node .agents/skills/run-app/driver.mjs < .agents/skills/check-a11y/all-pages.steps > "$TMPDIR/a11y-report.txt"
grep -E 'kinds of violation|failed' "$TMPDIR/a11y-report.txt" | sort -u
```

Check desktop width too:

```bash
node .agents/skills/run-app/driver.mjs --width 1280 < .agents/skills/check-a11y/all-pages.steps > "$TMPDIR/a11y-report-desktop.txt"
grep -E 'kinds of violation|failed' "$TMPDIR/a11y-report-desktop.txt" | sort -u
```

**One view** — pipe the steps that reach it, then `a11y <name>`:

```bash
node .agents/skills/run-app/driver.mjs <<'EOF'
nav /?tab=jazz&country=america
wait-for [aria-label="American jazz chronological axis"]
a11y american-branches
EOF
```

Each violation is one line: theme, view, impact (`critical` > `serious` > `moderate` > `minor`), the axe rule id, how many elements, what's wrong, and up to three CSS selectors. Rules are WCAG 2.1 A and AA plus axe's best practices. For a rule's details: `https://dequeuniversity.com/rules/axe/4.10/<rule-id>`.

## 2. Code review (what axe can't judge)

Read the changed components against `CODE_STYLE.md`, section Accessibility, and also:

- **Labels say what the control does**, not just exist. Every input has a visible label or `aria-label`; icon-only buttons have both `aria-label` and `data-tooltip` (never HTML `title`).
- **Toggle groups**: `role="group"` with `aria-label`, `aria-pressed` on each button (or `role="tablist"` / `role="tab"` + `aria-selected` for tab panels). Check for unlabelled groups:
  ```bash
  find src -name '*.tsx' -exec perl -0ne 'while (/<\w+[^>]*?role="group"[^>]*>/g) { print "$ARGV\n" unless $& =~ /aria-label/ }' {} +
  ```
- **Keyboard**: everything clickable is a `<button>` or `<a>`, not a `div` with `onClick`; focus moves sensibly when the detail drawer or a popover opens, and `Escape` closes it.
- **Live updates**: empty-state and filter summaries use `role="status"` or `aria-live="polite"`; errors use `role="alert"`.
- **Motion** respects `prefers-reduced-motion`.

- **Archive navigation** exposes the active tab and region. On mobile, verify modal focus containment, focus return and inert background content. Inspect keyboard access to off-screen graph nodes and the selected work after a deep link.
- **Link editor** exposes its field labels and validation error. Check that dismissing the popover keeps the drawer open and that closing the drawer returns focus to its trigger.

## Reporting

Group findings by rule, most severe first, with the view, theme, and selector; say which are in the changed code and which were already there. Fix contrast through the colour variables in `src/app/styles.css` (both `:root` and `:root[data-theme='dark']`), not per element.

## Known findings

List here any violation left on purpose, with the reason, so later sweeps don't chase it.

## Gotchas

- Contrast is measured on the rendered colours, so the same element can pass in one theme and fail in the other: always run both light and dark.
- Stop only the dev server process started for this review.
