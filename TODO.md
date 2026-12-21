# TODO

## GitHub Actions CI

- Add `.github/workflows/ci.yml` running on push and pull requests:
  - `yarn install --frozen-lockfile`
  - `yarn verify`
  - `yarn build`
  - `yarn audit --level high`
- In GitHub (Repo → Settings → Code security), enable **Secret scanning** and **Push protection** to guard manual pushes as well.

## Unit tests (Vitest)

- Install and configure `vitest` (add `yarn test` script and wire it into `.husky/pre-commit` and CI).
- Add unit tests for pure logic:
  - `src/entities/music/lib/catalog.ts` (`buildAlbumEntries`, `getArtistMap`, `getRelatedArtistSet`, `getAllLabels`, `getAllMovements`, and catalog data integrity: unique artist/album keys, valid `relatedArtistIds`, years within `MIN_YEAR..MAX_YEAR`).
  - `src/features/timeline-filters/lib/filterEntries.ts` (`filterAlbumEntries`, `countActiveFilters`, `getVisibleYears`, `groupEntriesByYear`, `buildSwimlanes`).
  - `src/features/timeline-filters/lib/urlState.ts` (`parseTimelineUrlState`, `serializeTimelineUrlState` — invalid/unknown params, inverted year bounds, round-trip stability).
  - `src/shared/lib/storage.ts` (corrupted JSON, unavailable storage fallback).

## Test management (TestRail)

- [ ] Try TestRail with manual cases for artist search, genre filters, album links and theme switching. Run the cases, record the results and review the report. Decide whether to import automated results from GitHub Actions.
