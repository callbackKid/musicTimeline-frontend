# Music Timeline

An interactive archive of Academic Music, American Jazz and Japanese Jazz. Visitors explore branch graphs, timelines, composer and musician dossiers, releases and recording links. Built with React + TypeScript + Vite following Feature-Sliced Design (FSD) in `src/`.

## Rules

The code rules are in `CODE_STYLE.md` and are binding; follow them from the first line you write, not only when a linter complains:

@CODE_STYLE.md

## Commands

- `yarn verify` — ESLint, Stylelint, Prettier check, TypeScript typecheck, FSD layer rules (`yarn fsd`), and dead code (`yarn knip`). Run it before saying a change is done.
- `yarn typecheck` — runs `tsc -b --noEmit` across app and node tsconfigs.
- `yarn lint:fix`, `yarn lint:css:fix`, `yarn format` — fix what can be fixed automatically.
- `yarn dev` — start the Vite dev server.
- `yarn build` — typecheck and create a production bundle.
- `yarn perf:budget` — build in memory and report compressed JavaScript and CSS per archive.

## Efficient collaboration

- Keep progress updates brief and useful.
- Group related changes into a coherent task when the requested scope allows it, so verification is not repeated after every small edit.
- During implementation, run focused checks for the affected area when they help catch a specific risk. Run `yarn verify` once after the completed batch, before reporting completion. If fixes follow that run, repeat the relevant checks and `yarn verify` on the final state.
- Keep the final reply concise: the result, verification status, and the next recommended step. Give more detail when the owner asks for it or a material risk or blocker needs explanation.

## Working here

- **Browser / screenshot checks**: do not run headless browser or screenshot checks (`driver.mjs`) automatically after edits. Run them only when the owner explicitly asks (or invokes `/run-app`, `/check-a11y`, or `/audit-app`).
- **Tooltips**: every hover/focus hint uses `data-tooltip` (rendered by `TooltipLayer` in `src/shared/ui/TooltipLayer.tsx`), never HTML `title`.
- **Browser storage**: read and write `localStorage` only through `load` / `save` / `remove` in `src/shared/lib/storage.ts`, and validate values read back before use.
- **Owner responsibilities**: the owner writes and runs tests, manages CI/CD and deploys. Leave those tasks to the owner unless explicitly delegated. Static analysis and local production builds are fine. Keep deployment configuration changes local when requested.
- **Git**: never `--no-verify`. Never read, print, or commit `.env.local` or secrets.
- **Code review**: follow the project checklist in [REVIEW.md](REVIEW.md).
- Talk to the owner in the language they write in; code, comments, and docs are in English.

## Agent tools

- Use the project skills `code-review` for diffs, `security-review` for frontend security and `global-audit` for a project-wide report. A global audit defaults to source review, static checks and local builds.
- Codex and Antigravity share scripts in `.agents/hooks/`. Keep both event formats working when changing hooks. The two configuration files are `.codex/hooks.json` and `.agents/hooks.json`.

## Session hygiene

Keep AI sessions short to avoid context rot:

- **One task, one session:** start a fresh session when switching to an unrelated task. What needs to persist lives in `AGENTS.md`, `CODE_STYLE.md`, `REVIEW.md`, and git commits.
- **Plan large features first** so the plan survives across sessions.
