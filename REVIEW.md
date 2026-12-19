# Code review checklist

Self-review and PR checklist tailored to this project (React + TypeScript + Vite + FSD in `src/`). Automated rules (`eslint`, `stylelint`, `prettier`, `tsc`, `steiger`, `knip`) are covered by `yarn verify`; this checklist covers what linters cannot judge.

## Code & architecture

- [ ] Keep each commit/PR focused on one logical change; read every changed file top to bottom and remove dead code, stale comments, and unnecessary comments on obvious code.
- [ ] Prefer explicit, self-documenting names for variables, components, functions, and types; add comments only for complex or non-evident logic that explains **why**.
- [ ] Use explicit conditions on non-booleans (`artist !== null`, `artist === null`, `value !== undefined`, `text.length > 0`) instead of truthy/falsy checks (`if (artist)`, `if (!text)`).
- [ ] Follow the Single Responsibility Principle (SRP) and FSD layer boundaries (`shared` ← `entities` ← `features` ← `widgets` ← `pages` ← `app`): keep pages as thin orchestrators (`≤ 180` non-blank lines), pure logic in `lib/` or `model/`, and split multi-view or oversized UI files into focused subcomponents and hooks.
- [ ] Avoid duplicating domain logic or helpers; reuse `src/shared/lib` and `src/entities/*`.
- [ ] Wrap fallible operations (`JSON.parse`, storage APIs, `fetch`) in `try/catch`; clean up timers, listeners, and subscriptions on unmount.
- [ ] Check security: avoid `dangerouslySetInnerHTML`, add `rel="noopener noreferrer"` on `target="_blank"` links, and never log secrets.
- [ ] Keep exact versions in `package.json` (no `^` or `~`) and justify any new dependency over built-in platform APIs. Include `yarn.lock` when dependency resolution changes.
- [ ] Keep archive imports lazy. Inspect loading and error states and compare cold-load sizes with `yarn perf:budget` when startup code, archive boundaries or dependencies change.

## Data integrity & storage

- [ ] Read cached browser state through `src/shared/lib/storage.ts` and validate unknown values (both `localStorage` and URL query parameters) before use; handle storage write failures (quota or private mode) gracefully.
- [ ] When adding or editing catalog entries (artists, albums, years, labels, `relatedArtistIds`), verify all artist IDs are unique, every `relatedArtistIds` reference points to an existing artist, and year coverage remains intact.
- [ ] Preserve academic deep links, stable recording IDs and legacy custom-link keys. Check valid movement and style references, edge direction and lane assignments across the three archives.
- [ ] Review storage migrations and recording links from catalog and local data. Validate the destination service and keep search fallbacks encoded.

## UI, theming & accessibility

- [ ] Test edge states: empty search, no matching filter combination (and reset button), single-year range, multi-criteria combinations, and long artist/movement names.
- [ ] Check desktop (`1280 px`) and phone (`390 px`) widths in both **light** and **dark** themes (no clipped controls, good contrast on genre pills and tooltips).
- [ ] Keep styles in component `.module.css` files using CSS variables from `src/app/styles.css`, never hardcoded colours (hex, named, `rgb`/`rgba`, `hsl`/`hsla`); keep Ant Design theme overrides centralized in `src/app/antdTheme.ts`; respect `prefers-reduced-motion`.
- [ ] Verify accessibility: visible label or `aria-label` on inputs, `aria-label` + `data-tooltip` (never `title`) on interactive hints/icon buttons, `role="group"` / `aria-pressed` or `role="tablist"` / `aria-selected` on toggles, and keyboard navigation (`Tab`, `Enter`, `Escape` to close popovers/drawer/tooltips).
- [ ] Check that keyboard focus stays visible and that modal drawers and dialogs keep focus inside while open, close on Escape, and restore focus to the trigger on close.
- [ ] Check that heading levels follow the page structure. Use CSS to adjust heading size.

## Audit coverage

- [ ] For catalog changes review `node .agents/skills/audit-app/catalog-audit.mjs` output. Confirm whether each candidate is new or pre-existing.
- [ ] Match changed screens to the [browser scenarios](.agents/skills/check-a11y/all-pages.steps). Record skipped states separately from completed scans. Leave execution to the owner unless delegated.

## Final verification

- [ ] Run `yarn verify` (`eslint`, `stylelint`, `prettier --check`, `typecheck`, `fsd`, `knip`) and `yarn build`.
- [ ] Record any visual or behavioral checks left to the owner under `AGENTS.md`.
