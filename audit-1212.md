# Audit — 2026-12-12

Findings from the full Music Timeline audit (code review, catalog integrity check, and browser check at `1280px` and `390px` in light and dark themes).

## 1. Functional Bugs

- [ ] **Swimlane views plot albums under the wrong years (all 4 lane modes broken)** _(Confirmed in browser)_
  - **Where:** `src/widgets/timeline-board/ui/SwimlaneTimeline.tsx:310`
  - **Repro:** Open Jazz tab → set **Timeline lanes** to `Genre`, `Instrument`, `Label`, or `Artist` (`/?group=genre`, `/?group=artist`). Albums shift leftward into earlier year columns (e.g., _The Toshiko Trio_ 1956 under 1955, _The Sharps and Flats Recital_ 1959 under 1956, _Modern Jazz_ 1960 under 1955).
  - **Cause:** Each year cell uses Ant Design `<Flex vertical>`, and AntD v6 applies `.ant-flex:empty { display: none }`, hiding empty year cells and collapsing the CSS Grid tracks while `.spanLine` stays at the real year offset.
  - **Fix:** Replace `<Flex vertical>` on year cells with a plain `<div>` (`.cell` already uses `display: flex; flex-direction: column`).

- [ ] **Academic Movement dropdown search fails when typing spaces/labels** _(Confirmed in browser)_
  - **Where:** `src/pages/academic-music/ui/AcademicCriteriaBar.tsx:146-157`
  - **Repro:** Open Academic tab → open **Movement** select → type `late r`. Zero options match because `<Select showSearch>` filters by `value` (`late-romanticism`) instead of `label` (`Late Romanticism`).
  - **Fix:** Add `optionFilterProp="label"` to the Movement `<Select>`.

- [ ] **Dead movement `classical-foundation` still appears in Academic Movement dropdown** _(Confirmed in browser & catalog check)_
  - **Where:** `src/entities/academic-movements/model/academicMovements.ts`, `src/pages/academic-music/ui/AcademicCriteriaBar.tsx`, `src/entities/academic-movements/lib/catalog.ts:14-25`
  - **Repro:** Academic tab → select **Classical & Early Romantic Foundation** in the Movement dropdown. Always shows empty state (`0/122 composers · 0/235 works`) because 0 composers and 0 works reference it.
  - **Fix:** Remove `classical-foundation` from `academicMovements` (or filter dropdown options to movements with composers) and update `fallbackMovement` in `catalog.ts`.

- [ ] **18 composer rows render as empty `0`-work tracks when Academic timeline is grouped by Movement** _(Confirmed in browser & catalog check)_
  - **Where:** `src/pages/academic-music/model/useAcademicMusicState.ts:73-85`, `src/pages/academic-music/ui/AcademicTimelineBoard.tsx:61-66`, `src/entities/academic-movements/model/academicComposers.ts`
  - **Repro:** Academic tab → set **Group by** to `Movement`. 18 of 173 rows show a `0` badge and a blank track (e.g., Fauré, Dukas, Schreker under _Late Romanticism_; Stravinsky, Matyushin, Krein, Feinberg, Wyschnegradsky, Golyshev under _Early Modernism_; Milhaud, Poulenc under _Les Six_).
  - **Fix:** Include a composer in a movement section only when they have at least one work in that movement, or ensure every listed `movementId` has a matching work.

- [ ] **Global `prefers-reduced-motion: reduce` rule is defeated by CSS specificity** _(Confirmed in browser & code reading)_
  - **Where:** `src/app/styles.css:207-215`
  - **Repro:** With `prefers-reduced-motion: reduce`, `* { transition-duration: 0.01ms }` (`0,0,0`) is overridden by every class-scoped `transition` rule (`≥ 0,1,0`), and `transition-delay` (e.g., `220ms` in `AppSidebar.module.css`) is not cleared.
  - **Fix:** Add `!important` and `transition-delay: 0s !important` inside the reduced-motion block in `src/app/styles.css`, or add per-component reduced-motion overrides.

- [ ] **Even-numbered Artist swimlane rows never show focus/related hover highlight** _(Code reading)_
  - **Where:** `src/widgets/timeline-board/ui/SwimlaneTimeline.module.css:125-135`
  - **Repro:** Switch Jazz **Timeline lanes** to `Artist` and hover an artist on an even row. `.row:nth-child(even)` (`0,2,0`) overrides `.laneFocused` and `.laneRelated` (`0,1,0`).
  - **Fix:** Increase selector specificity to `.row.laneFocused` / `.row.laneRelated` or guard the zebra rule with `:not(.laneFocused):not(.laneRelated)`.

- [ ] **Clicking a movement inside `AcademicDetailDrawer` keeps conflicting Tradition/Search filters** _(Code reading)_
  - **Where:** `src/pages/academic-music/model/useAcademicMusicState.ts:138-142`, `src/pages/academic-music/ui/AcademicDetailDrawer.tsx:161-168`
  - **Repro:** Filter Academic tab to `Tradition = Russian & Soviet`, open a composer, navigate via **Related Composers** to an International composer, and click one of their movements. Existing filters stay active and produce an empty screen.
  - **Fix:** Clear `search` and `selectedTradition` inside `handleFilterByMovement`, matching Jazz's `applySingleFilter`.

- [ ] **Clicking an empty year in `YearScrubber` does nothing in Vertical mode** _(Code reading)_
  - **Where:** `src/features/timeline-filters/ui/YearScrubber.tsx:57`, `src/widgets/timeline-board/ui/ChronologicalTimeline.tsx:83-85`
  - **Repro:** Jazz tab → `Vertical` direction → filter to a sparse artist → click an empty in-range year in the header scrubber. Bar highlights, nothing scrolls.
  - **Fix:** Disable empty years in vertical mode or scroll to the nearest populated year.

## 2. UX and Design

- [ ] **Academic timeline sticky year ruler scrolls off screen** _(Confirmed in browser)_
  - **Where:** `src/pages/academic-music/ui/AcademicTimelineBoard.module.css:16-37`
  - **Repro:** Scroll down on Academic timeline; `.rulerRow` scrolls off the top (`rulerTop: -509px` at `scrollY: 600`) because `.timelineScroller` has `overflow-x: auto` without a `max-height`.
  - **Fix:** Add `max-height: calc(100dvh - 110px)` to `.timelineScroller` (matching `SwimlaneTimeline.module.css`).

- [ ] **Academic `COMPOSER` corner header wraps mid-word (`COMPOS` / `ER`)** _(Confirmed in browser)_
  - **Where:** `src/pages/academic-music/ui/AcademicTimelineBoard.tsx:191-196`, `src/pages/academic-music/ui/AcademicTimelineBoard.module.css:39-61`
  - **Fix:** Add `white-space: nowrap` on the label and tighten or stack the count text.

- [ ] **Phone (`390px`) sticky columns consume 50–60% of the viewport on Academic timeline & Jazz swimlanes** _(Confirmed in browser)_
  - **Where:** `src/pages/academic-music/ui/AcademicTimelineBoard.module.css:31`, `src/pages/academic-music/lib/workPinLayout.ts:13`, `src/widgets/timeline-board/ui/SwimlaneTimeline.tsx:42`
  - **Fix:** Narrow the sticky column on `@media (max-width: 760px)` (e.g., `128px–140px`) and keep JS width constants in sync.

- [ ] **Jazz filter query params stay in the URL when switching to Academic tab** _(Confirmed in browser)_
  - **Where:** `src/app/App.tsx:69-79`, `src/pages/timeline/model/useTimelineState.ts:69-76`
  - **Repro:** Filter Jazz (`/?genre=hard+bop`) and switch to Academic → URL becomes `/?genre=hard+bop&tab=academic`.
  - **Fix:** Scope URL parameters per active tab or strip Jazz params while on Academic.

- [ ] **Jazz `Filter by` tablist misses ARIA linkage and arrow-key navigation** _(Code reading)_
  - **Where:** `src/features/timeline-filters/ui/FilterByRow.tsx:55-86`, `src/features/timeline-filters/ui/FilterValuePills.tsx:50-57`
  - **Fix:** Add `id`, `aria-controls`, `aria-labelledby`, roving `tabIndex`, and `ArrowLeft`/`ArrowRight`/`Home`/`End` handling (matching `AppSidebar.tsx`).

## 3. Code Rules and Docs

- [ ] **Unnecessary `as` casts** _(Code reading)_
  - **Where:** `src/shared/lib/customLinks.ts:89`, `src/features/timeline-filters/lib/urlState.ts:37,40`
  - **Fix:** Replace with `'key' in value` narrowing in `customLinks.ts` and `Set<string>` in `urlState.ts`.

- [ ] **Large inline `renderComposerRow` helper (~98 lines) inside `AcademicTimelineBoard`** _(Code reading)_
  - **Where:** `src/pages/academic-music/ui/AcademicTimelineBoard.tsx:61-158`
  - **Fix:** Extract `AcademicComposerRow` into its own component file in `src/pages/academic-music/ui/`.

- [ ] **`SwimlaneTimeline` scroll arrows omit `aria-label`** _(Code reading)_
  - **Where:** `src/widgets/timeline-board/ui/SwimlaneTimeline.tsx:137-152`
  - **Fix:** Add `aria-label="Scroll earlier in timeline"` and `"Scroll later in timeline"` to match `ChronologicalTimeline`.

- [ ] **`README.md` is a single stub line** _(Code reading)_
  - **Where:** `README.md:1`
  - **Fix:** Add project summary and `yarn dev` / `yarn verify` / `yarn build` instructions.
