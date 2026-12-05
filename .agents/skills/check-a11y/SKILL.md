---
name: check-a11y
description: Check accessibility (a11y) of the Music Timeline UI — every timeline view, filter state, and the detail drawer — with axe-core in a real browser in light and dark theme, plus a review of the code against the Accessibility rules in CODE_STYLE.md. Use when asked to check accessibility, a11y, contrast, screen reader support, labels or keyboard use, or before shipping a UI change.
---

Two halves: **axe-core** finds what a machine can see on the rendered page (missing labels and names, broken ARIA, colour contrast, heading order); a **code review** covers what it can't (whether a label makes sense, keyboard flow, status messages). Both run on the driver of the `run-app` skill. All paths are relative to the repo root.

## Setup (once per machine)

The same cache folder as the `run-app` skill, with `axe-core` added:

```bash
npm install --prefix ~/.cache/musictimeline-playwright --no-save --silent playwright-core@1.48.2 axe-core@4.10.2
```

## 1. Automated check (axe-core)

Start the dev server as in the `run-app` skill (`yarn dev --port 5173 --strictPort` as a background task, then wait for `curl -sf http://localhost:5173/`).

**All views** — chronological timeline, swimlanes, empty filter state, and detail drawer in light and dark themes at 390 px:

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
click button Genre
a11y swimlane-genre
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

## Reporting

Group findings by rule, most severe first, with the view, theme, and selector; say which are in the changed code and which were already there. Fix contrast through the colour variables in `src/app/styles.css` (both `:root` and `:root[data-theme='dark']`), not per element.

## Known findings

List here any violation left on purpose, with the reason, so later sweeps don't chase it.

## Gotchas

- Contrast is measured on the rendered colours, so the same element can pass in one theme and fail in the other: always run both light and dark.
- Stop the dev server when finished: `lsof -ti:5173 -sTCP:LISTEN | xargs kill`.
