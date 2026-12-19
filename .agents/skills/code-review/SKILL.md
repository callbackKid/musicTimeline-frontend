---
name: code-review
description: Review Music Timeline changes, a PR, or outgoing commits for regressions in archive data, graph layout, navigation, storage and accessibility. Use for a focused diff review or the review stage of commit-and-push.
---

# Music Timeline diff review

Review only the requested scope. Default to reporting findings. When invoked by `commit-and-push`, follow that skill's rules for in-scope fixes and re-review.

1. Read `REVIEW.md` and `CODE_STYLE.md`. Inspect `git status --short --branch`, `git diff` and `git diff --staged`. Read relevant untracked sources, excluding secrets and generated files. For an outgoing review, include `git diff @{upstream}..HEAD` when an upstream exists. For a PR, use its merge base.
2. Trace each change from its public slice export to the consuming view. Check the rules below where relevant, including behavior when switching tabs and restoring a shared URL.
3. Separate regressions from pre-existing issues. Report findings first, ordered by severity, with a file and line, user impact, triggering condition and smallest reasonable fix. If clear, say so and identify any unverified behavior.

## Catalog and graph invariants

For catalog diffs run `node .agents/skills/audit-app/catalog-audit.mjs` with the project Node version. Read the report for candidate issues and check each against the diff.

- Academic works use stable composer, movement and work IDs. Check primary and related movement membership, composer references in connections, lane assignments and the path resolver in `src/pages/academic-music/lib/academicDetailPath.ts`. Renaming an ID can break a shared link.
- American jazz recordings reference valid musician styles and related styles. Follow lane and edge changes through `src/entities/american-jazz-styles/model/lineage.ts` and `src/pages/timeline/lib/americanJazzGraphLayout.ts`.
- Japanese releases retain unique album IDs and legacy link keys, valid related artists and supported years. Trace filters through both the graph and timeline views.
- For all three graphs inspect chronology of lineage edges separately from overlaps and reactions. Check endpoint visibility, axis bounds, lane spacing and arrow direction after filtering and zoom.

## State and delivery

Trace URL cleanup in `src/app/App.tsx` and `TimelinePage.tsx`, including legacy links without a tab. Check custom-link migrations, failed storage writes, focus restoration and lazy loading failures. Review bundle impact for new static imports. Follow the owner's testing and deployment boundaries in `AGENTS.md`.
