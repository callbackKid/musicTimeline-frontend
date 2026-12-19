---
name: global-audit
description: Produce a prioritized project-wide Music Timeline health report across Academic Music, American Jazz and Japanese Jazz, including catalog integrity, performance, security, accessibility and maintenance. Use for a full audit or release readiness review.
---

# Whole-project audit

Cover the current project, including relevant local changes. Keep the report read-only. Follow `AGENTS.md` for ownership of tests, CI/CD and deployment. This skill alone does not authorize browser runs.

1. Record the branch, revision and local changes. Read `CODE_STYLE.md`, `REVIEW.md` and `TODO.md`. Distinguish planned safeguards from active configuration.
2. Run the allowed static checks once with `yarn verify`. For build health use `yarn build` and `yarn perf:budget`. Report gzip bytes for each archive including its shared dependencies. Identify new eager imports, duplicated data and unnecessary layout recomputation.
3. Apply the catalog and graph checklist in `../code-review/SKILL.md` to all three archives. Include graph routing, filter compatibility, browser history and saved recording links. Use the static review sections of `../audit-app/SKILL.md` and confirm each candidate in context.
4. Apply `../security-review/SKILL.md`. Read the accessibility review section of `../check-a11y/SKILL.md` for focus, keyboard navigation, controls, live announcements and reduced motion. Use owner-supplied browser results when available.
5. Check documentation and hook coverage against the active code paths. Identify stale instructions and missing coverage separately from confirmed defects.

Lead with the most consequential findings, deduplicated across skills. Include evidence and file locations, state which checks ran, identify unverified areas and recommend the first fix. Avoid claiming browser or deployed behavior from source inspection.
