# Code style

The rules for all code in this repository. Rules marked 🤖 are checked by tools (`yarn verify`); the rest are checked by reading the diff before a commit.

## How the rules are enforced

| When     | What runs                                                                                                                      |
| -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Any time | `yarn verify` runs ESLint, Stylelint, Prettier (`--check`), TypeScript (`tsc -b`), Steiger (FSD layers), and Knip (dead code). |
| Auto-fix | `yarn lint:fix`, `yarn lint:css:fix`, and `yarn format` fix everything automatically fixable.                                  |

The checkable rules live in `eslint.config.js`, `.stylelintrc.json`, `.prettierrc.js`, `steiger.config.js`, `knip.json`, and the `tsconfig*.json` files; when a rule here changes, change it there too.

VS Code uses the shared settings in `.vscode/settings.json`. Install the recommended extensions to format on save and apply ESLint and Stylelint fixes on explicit saves. Knip ignores the binary name `audit` because Yarn Classic provides it as a built-in command.

## Formatting 🤖

Prettier decides: 100 columns, single quotes, semicolons, trailing commas where ES5 allows, parentheses around arrow parameters. Never format by hand against it.

## Naming

- **Prefer explicit, self-explanatory names over comments**: choose descriptive names for variables, components, functions, and types so intent is clear directly from the code.
- **Whole words** for every variable, parameter, function, and type: `album`, `artist`, `index`, `event`, `previous`, not `a`, `i`, `e`, `prev`. Short real words are fine: `id`, `key`, `url`, `row`. 🤖 for one-letter names.
- **Exception**: `a` and `b` are allowed as the two sides of a comparator pair.
- **No abbreviations in function and type names**: `filterAlbumEntries`, `ChronologicalTimeline`, not `fltEntries`, `ChronoTl`.
- `camelCase` for variables and functions, `PascalCase` for components and types, `UPPER_SNAKE_CASE` for module-level constants (`MIN_YEAR`, `MAX_YEAR`).
- Booleans read as a fact: `isSelected`, `isEmpty`, `hasActiveFilters`.
- Files: a component file is named after its component (`AlbumCard.tsx`); logic files are `camelCase.ts`; CSS Modules live beside their component (`AlbumCard.module.css`).

## TypeScript

- Unreachable code is an error in the app and Vite TypeScript projects. Both use type-aware ESLint rules. 🤖
- No `var`; use `const` by default and `let` only when reassigned (`no-var`, `prefer-const`) 🤖.
- Prefer arrow functions. Keep function declarations where the code relies on hoisting, overloads, or a function's own `this`.
- `strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noUncheckedSideEffectImports`, `noImplicitOverride`, `noImplicitReturns`, `erasableSyntaxOnly`, and `verbatimModuleSyntax` are on 🤖. An array or record lookup may be `undefined`: handle it with a guard, a default (`?? ''`), or destructuring defaults.
- No `any` 🤖 (`typescript-eslint` `strictTypeChecked`). Untrusted data (such as `localStorage` or external responses) is `unknown` until validated.
- No non-null `!` 🤖. Handle the missing case, or narrow with a check.
- No `as` type assertions (`@typescript-eslint/consistent-type-assertions: never`) 🤖 — narrow with guards, `Set<string>`, or typed augmentations instead (`as const` for literal tuples is allowed).
- Types are imported as types: `import type { Artist }` or `import { type Artist, MIN_YEAR }` 🤖.
- Use `type` aliases instead of `interface` (`@typescript-eslint/consistent-type-definitions`) 🤖.
- Unions of string literals instead of enums (`type Theme = 'light' | 'dark'`) 🤖. When the values are also needed at runtime, derive or pair them with a typed `as const` array.
- Exhaustive `switch` statements over union types (`@typescript-eslint/switch-exhaustiveness-check`) 🤖.
- `===` and `!==` everywhere 🤖.
- **Explicit conditions only**: avoid truthy/falsy checks on non-boolean values (`@typescript-eslint/strict-boolean-expressions`) 🤖. Check nullable, string, and numeric values explicitly (`artist !== null`, `artist === null`, `value !== undefined`, `text.length > 0`, `count > 0`) instead of `if (artist)` or `if (!text)`.
- Always use `{ … }` braces on `if`, `else`, `for`, and `while` blocks (`curly: ['error', 'all']`) 🤖.
- No `else` immediately after `return` (`no-else-return`) 🤖.
- No nested ternary expressions (`no-nested-ternary`) 🤖 — use `if`/`else`, a lookup map, or a small helper.
- No unused variables, parameters, imports, files, exports, or dependencies 🤖 (ESLint + Knip). Delete dead code instead of commenting it out.
- Numbers with a meaning are named constants with a comment: `const LANE_LABEL_WIDTH = 216`.

## Imports 🤖

- Sorted automatically by `eslint-plugin-perfectionist`: side-effect imports, `node:`, external packages, `@/` project aliases, relative paths, then style imports; named imports and exports sorted alphabetically. Don't reorder by hand.
- `src/` follows [Feature-Sliced Design](https://feature-sliced.design/): layers `app` → `pages` → `widgets` → `features` → `entities` → `shared`. A file imports only from layers below its own, and slices of one layer don't import each other 🤖 (Steiger, `steiger.config.js`, in `yarn verify`). New code goes in the lowest layer that has everything it needs.
- Between slices (and between segments of `shared`), import through the `@/` alias; inside one slice or segment, use relative paths.
- A slice of `entities`, `features`, `widgets`, or `pages` is imported from outside only through its `index.ts` (`@/entities/music`, not `@/entities/music/model/types`); export names in `index.ts` when another layer needs them.
- No `import React`; import only what is used: `import { type CSSProperties, useState } from 'react'`.

## React

- **Single Responsibility Principle (SRP)**: each component owns one focused job (for example, a button handles rendering and user interaction; a criteria bar handles filter controls; a board renders one view). Don't combine filter bars, multiple view modes, and page state in one file.
- **Keep pages as thin orchestrators** (like `TimelinePage.tsx` and `AcademicMusicPage.tsx`): extract page/feature state into `model/` hooks, pure layout/domain logic into `lib/`, and distinct UI sections into their own component + `.module.css` files.
- **Load secondary pages and heavy widgets on demand** with `lazy()` to reduce the startup bundle. Render a loading state through `Suspense` and use an error boundary to show an unavailable state if the chunk fails to load.
- **Component size limits 🤖**: ESLint enforces `max-lines` (excluding blank lines and comments) at **180 lines** for `src/pages/**/*Page.tsx` and **330 lines** for all other `src/**/*.tsx` components; aim for ~200 lines or less when writing new components and avoid large inline `render*` helpers that belong in their own component file.
- Function components, default-exported, one main component per file; a slice's `index.ts` re-exports it by name (`export { default as AlbumCard } from './ui/AlbumCard'`). Small helper components used only by it may live in the same file.
- Use stable keys from the data (such as `entry.key` or `lane.id`) for lists that can be reordered, filtered, or edited.
- SVG icons live in separate named-export files under `src/shared/ui/icons/` (`IconLightTheme.tsx`, `IconDarkTheme.tsx`, `IconSearch.tsx`, …), never inline in feature or page components.
- Exception: React error boundaries (`src/app/ErrorBoundary.tsx`) use a class component as required by React.
- Props are typed inline next to the destructuring (or via a local `Props` type); shared shapes are exported types.
- List the props a component accepts explicitly; avoid catch-all `...props` spreads.
- Explicit `type="button"` (or `type="submit"`) on every `<button>` (`react/button-has-type`) 🤖.
- The rules of hooks and complete dependency lists 🤖. Don't silence `react-hooks/exhaustive-deps`.
- **Rendering and state updaters are pure.** No storage writes, DOM mutations, or network requests inside `setState((previous) => …)` or in the component body.
- Clean up timers, listeners, and subscriptions in effect cleanup functions.
- Don't store what can be computed from props or other state.
- A promise that is deliberately not awaited is marked: `void loadData()` (`@typescript-eslint/no-floating-promises`, `no-misused-promises`, `await-thenable`) 🤖.
- External links: `target="_blank" rel="noopener noreferrer"` 🤖.
- Validate user-supplied external URLs before rendering or opening them. Allow only HTTP and HTTPS, and check the hostname when the link is intended for a specific service, as in `src/shared/lib/customLinks.ts`.
- No `dangerouslySetInnerHTML` and no components declared inside render (`react/no-danger`, `react/no-unstable-nested-components`) 🤖.

## State and storage

- `localStorage` only through `load` / `save` / `remove` in `src/shared/lib/storage.ts` 🤖. Validate values read back before using them.
- URL query parameters (`src/features/timeline-filters/lib/urlState.ts`) are untrusted external input: parse and validate every parameter against allowed values and bounds before applying it to state.
- Shared browser stores (such as `src/shared/lib/theme.ts`) expose a hook built on `useSyncExternalStore` and plain getters for code outside React.
- Keep `useSyncExternalStore` snapshots immutable. Reuse the same snapshot while the store is unchanged and replace it when the data changes.
- Logic without UI lives in plain functions in `lib/` and `model/` segments so it can be tested without a browser.

## Comments

- **Do not add comments for self-explanatory code.** Prefer explicit, descriptive names for variables, components, functions, and types over explanatory comments.
- Only add a comment when a function, component, or block has complex or non-evident logic—explain **why**, invariants, edge cases, or workarounds, never what the code already says.
- **A comment that fits on one line is `//`**, wherever it is. Use `/** … */` only for multi-line comments. Exceptions: JSX keeps `{/* … */}`, CSS keeps `/* … */`.
- Comments are in English and stay accurate when code changes.
- An `eslint-disable` needs a reason on the same line, and is the last resort; unused disable directives are errors 🤖.

## Styles

- CSS and CSS Modules are linted by Stylelint (`yarn lint:css`, `.stylelintrc.json`) 🤖.
- Theme variables, base styles, and resets live in `src/app/styles.css`.
- Keep styles owned by a component, feature, widget, or page in a `.module.css` file beside its UI (`AlbumCard.module.css`).
- Shared light/dark theme tokens (surfaces, inks, borders, primary accent, sans/mono fonts, radii) have a single source of truth in `src/app/antdTheme.ts` (`THEME_PALETTES`), applied to Ant Design via `<ConfigProvider>` and mirrored onto `:root` CSS variables via `applyThemeCssVars` in `src/app/App.tsx`. Domain-specific tokens (genre palette, obi/indigo accents, shadows) live in `src/app/styles.css`.
- Hardcoded hex, named, `rgb()`/`rgba()`, and `hsl()`/`hsla()` colours and `!important` are blocked by Stylelint outside `src/app/styles.css` 🤖. Import Ant Design components by name (`import { Button, Drawer } from 'antd'`) for tree-shaking.
- Dark theme tokens live once under `:root[data-theme='dark']` in `src/app/styles.css`, applied before first paint by `public/theme-init.js` and managed by `src/shared/lib/theme.ts`.
- Check every UI change in light and dark themes and at phone width (390 px).
- Stylelint disable comments require a reason. Redundant disables and unused ESLint inline configuration are errors. 🤖
- Use camelCase class names in CSS Modules (`.yearScrubber`, accessed as `styles.yearScrubber`) and lowercase names with hyphens for global classes (`.year-scrubber`). Name classes for the element's role. Stylelint enforces the module naming pattern. 🤖
- Motion respects `prefers-reduced-motion`.
- Delete unused CSS classes when the code using them is removed.

## Accessibility

- Static JSX accessibility checks run via `eslint-plugin-jsx-a11y` 🤖.
- Every input has a visible label or an `aria-label`; icon-only buttons have an `aria-label` and a `data-tooltip`.
- Tooltips use `data-tooltip`, never `title` on HTML elements 🤖: `TooltipLayer` displays them styled on hover and on keyboard focus in both themes. `title` stays only where required for screen readers, such as an `<iframe>`.
- Groups of toggle buttons use `role="group"` with a label and `aria-pressed` (or `role="tablist"` / `role="tab"` + `aria-selected` for tab panels).
- Live summaries use `aria-live="polite"` or `role="status"`.

## Dependencies

- Exact versions in `package.json`, no `^` or `~`.
- A new dependency needs a reason a few lines of our own code can't cover. Prefer built-in platform APIs.

## Before a commit (by hand)

1. Read the diff top to bottom.
2. Run `yarn verify` and `yarn build`.
3. Click through the timeline in both light and dark themes, and at phone width (390 px).
4. Test empty/no-match filter states and keyboard navigation (Tab, Enter, Escape).
