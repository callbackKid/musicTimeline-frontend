---
name: commit-and-push
description: Run a code review against REVIEW.md and CODE_STYLE.md, commit the changes in Music Timeline with a message written by the commit-message skill, then push the branch to GitHub, without stopping to ask in between. Use only when the owner asks to commit and push, or types /commit-and-push; a request to commit alone does not push.
---

Commits the current changes in the repo's style and pushes them. The owner asked for this to run straight through: no "shall I commit?" and no "shall I push?" in between. Stop only for the problems listed below. Run the commands from the repo root.

## 1. Before anything

```bash
git status --short --branch
git fetch --quiet
git status --short --branch
```

- Nothing to commit and nothing ahead of `origin`: say so and stop.
- The branch is **behind** `origin` (someone pushed from another machine or from GitHub): stop and say so. Don't pull, rebase or merge on your own; the owner decides.
- Nothing to commit but commits ahead of `origin`: review the outgoing commits, then go to Push.

## 2. Code review

Before staging, perform a full code review of the staged, unstaged, and untracked files in scope (plus the diff of any commits already ahead of the upstream). Use the `code-review` skill when available and check every relevant item in `REVIEW.md` and `CODE_STYLE.md`:

- **Diff & behavior**: read the actual diff (`git diff`, `git diff --staged`) for regressions, dead code, naming/style breaks, security (`dangerouslySetInnerHTML`, external links, URL/storage validation), accessibility, and unrelated changes that should be split into separate commits.
- **Catalog integrity** (when files under `src/entities/*/model/` changed): verify unique IDs (`composer.id`, `work.id`, `album.id`, `legacyKey`), valid `relatedArtistIds` / `composerIds` / movement references, no duplicate movement IDs, every listed `composer.movementIds` backed by at least one work, and chronological lineage edges.
- **Build check**: confirm `yarn build` succeeds in addition to `yarn verify` when code or catalog files changed.
- **Fix or block**: fix clear blocking issues introduced by the changes when the fix is in scope, then re-review the fix. If a blocking issue remains, stop before committing or pushing and explain it. Report unrelated existing issues separately.
- When the review is clear, continue with the authorized commit and push.

## 3. Commit

Invoke the `commit-message` skill with the Skill tool, with the argument `commit`, and follow it, with these differences:

- **Don't ask before committing.** When the changes split into unrelated groups, make one commit per group, each with its own message, without asking first.
- Its "no push" rule doesn't apply here: this skill pushes in step 4.

Its other rules still hold: stage only the files of each commit, `yarn -s verify && git commit …` so a failed check stops the commit, never `--no-verify`. If a check fails, fix what it reports when the fix is obvious and small (formatting, an unused import), then commit; otherwise stop and report the error without pushing.

## 4. Push

```bash
git log --oneline @{upstream}..HEAD
git push
git status --short --branch
```

- Push the current branch to its own upstream with a plain `git push`. Never `--force` or `--force-with-lease`, never `--no-verify`, never push a branch that has no upstream (ask instead).
- Rejected because `origin` moved meanwhile: stop and report it. The commits stay local and nothing is lost.
- Asked for a password or a device code: git's login has expired. Tell the owner to run `! gh auth login --web --git-protocol https` and try again.

## 5. Report

In a few lines: a brief summary of the code review (clean or what was fixed), each commit's short hash and subject, that the push went through, and that the branch now matches `origin`. Show a commit's full message only when it has a body worth reading.
