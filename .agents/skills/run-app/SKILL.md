---
name: run-app
description: Run, start and drive the Music Timeline app in a real browser, take screenshots of its UI at phone and desktop widths in light and dark theme, and check a UI change works (clicks, typing, console errors, sideways scroll). Use when asked to run the app, screenshot a view, check a change in the browser, or verify UI visually.
---

The app is a Vite + React static site (no backend). An agent drives it with `.agents/skills/run-app/driver.mjs`: headless Google Chrome via `playwright-core`, against `yarn dev`. All paths are relative to the repo root.

## Setup (once per machine)

Google Chrome must be installed (`/Applications/Google Chrome.app`); the driver uses it instead of downloading a browser. `playwright-core` goes into a cache folder outside the repo, so the project gets no new dependency:

```bash
npm install --prefix ~/.cache/musictimeline-playwright --no-save --silent playwright-core@1.48.2
```

## Run (agent path)

1. Start the dev server in the background (as a background task, not with `&`), then wait until it answers:

```bash
yarn dev --port 5173 --strictPort
```

```bash
until curl -sf -o /dev/null http://localhost:5173/; do sleep 1; done
```

2. Pipe steps to the driver. It runs them once per theme (light, then dark, via `colorScheme`) at 390 px wide by default. To avoid re-prompting for command approval, write steps to a scratch file and pass it via `< file` (or reuse an existing `.steps` file) instead of inline `<<'EOF'` heredocs:

```bash
node .agents/skills/run-app/driver.mjs <<'EOF'
wait-for [aria-label="Chronological axis"]
shot academic-default
nav /?tab=jazz&country=japan&group=genre
sidebar open
click button Timeline
sidebar dismiss
wait-text YEAR →
shot timeline-swimlane-genre
EOF
```

Check desktop width too with `--width 1280`:

```bash
node .agents/skills/run-app/driver.mjs --width 1280 <<'EOF'
nav /?tab=jazz&country=america
wait-for [aria-label="American jazz chronological axis"]
shot american-jazz-desktop
EOF
```

3. **Look at the screenshots** with the Read tool. Paths are printed (`$TMPDIR/musictimeline-shots/<name>-<theme>.png`). The last line is `OK: …` or the list of problems; the exit code is 1 when there were any.

4. Stop only the server process started for this request.

### Steps

| Step                              | Does                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------- |
| `nav <path>`                      | Navigates to a path relative to `BASE_URL` (usually `/`)                        |
| `sidebar open`                    | Opens the filters if collapsed and waits for the selected tab                   |
| `sidebar dismiss`                 | Closes modal filters on phones and keeps desktop filters visible                |
| `wait-hidden <selector>`          | Waits for the first match to disappear or become hidden                         |
| `wait-path <path>`                | Waits for an exact URL pathname, ignoring query parameters                      |
| `click <role> <name>`             | Clicks by accessible role and exact name; `/regex/` for a partial name          |
| `click-text <text>`               | Clicks the element with exactly this text                                       |
| `hover <role> <name>`             | Rests the pointer on an element long enough for `TooltipLayer` to appear        |
| `press <key>`                     | Presses a key: `Tab`, `Enter`, `Escape`…                                        |
| `eval <expression>`               | Prints the value of a JavaScript expression in the page (for debugging)         |
| `fill <selector> @<index> <text>` | Types into the n-th match of a CSS selector                                     |
| `wait-text <text>`                | Waits until the text appears                                                    |
| `wait-for <selector>`             | Waits until an element exists                                                   |
| `shot <name>`                     | Full-page screenshot, and checks the page doesn't scroll sideways               |
| `shot-element <selector> <name>`  | Screenshot cropped to one element                                               |
| `classes <selector>`              | Prints the class of every match                                                 |
| `a11y <name>`                     | Runs axe-core on the page; needs axe-core installed, see the `check-a11y` skill |

Lines starting with `#` are skipped. A line `---` ends a block: when a step fails, the rest of its block is skipped and the next block runs. Options: `--themes light` (one theme), `--width 1280` (desktop), `--scale 3` (high-DPI), `--out <dir>`.

## Troubleshooting

- `fill needs: fill <selector> @<index> <text>`: the index was written without `@` (`0` instead of `@0`).
- `step "click …" failed: locator.click: Timeout`: the name or role doesn't match, or the button is disabled.
- `Cannot find module 'playwright-core'`: run the Setup line. Another location: `PLAYWRIGHT_DIR=<folder> node …`.
- If port 5173 is busy, use `--port 5174` and `BASE_URL=http://localhost:5174`.
