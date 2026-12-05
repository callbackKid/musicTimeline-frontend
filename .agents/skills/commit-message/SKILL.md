---
name: commit-message
description: Write a good commit message for the changes in Music Timeline (staged, or uncommitted when nothing is staged), in the repo's own style, and suggest splitting unrelated changes into separate commits. Commits only when asked. Use when asked to write or improve a commit message, describe the changes, or commit.
---

Writes the commit message for what changed, in the style of this repo's commits. Run the commands from the repo root.

## 1. See what changed

```bash
git status --short
git diff --staged --stat
git diff --staged
```

Nothing staged: use `git diff --stat` and `git diff` (plus the content of new, untracked files) and say that the message covers the unstaged changes. Then check recent history:

```bash
git log --format='%s' -20
```

Read the diff itself, not only the file names: the message says what changed for the person using the app, which file names don't show.

## 2. One commit or several?

Group the changes by what they are for (a feature, a bug fix, a skill or hook, docs). When two groups have nothing to do with each other, propose one commit per group: list each group's files and its subject line, and ask before staging anything. Small follow-ups of the same work (its README line, style update, catalog entry) belong in its commit.

## 3. Write the message

**Subject line**, the one that matters most:

- `<feature or area>: <what it does now, for the person using it>`, in plain English, lowercase except proper names (FSD, WCAG, Japanese), no full stop.
- The result, not the work: `swimlanes: group releases by record label and instrument with sticky row headers`, not `updated SwimlaneTimeline.tsx`.
- A bug fix names what was wrong and is now right: `detail drawer: Escape closes the drawer without resetting active filters`, not `drawer bug fixed`.
- Two related results: join them with `;` (`contrast up to WCAG AA in both themes; year scrubber alignment fixes`). More than two: name the main one and put the rest in the body.
- Aim for 72 characters; up to about 100 is fine when the result needs the words. Never `+`, `and stuff`, `fixes`, `wip`.

**Body**, after an empty line, when the subject can't say it all. Wrap at 100 columns, like the code.

- One short paragraph or a few bullets per part: what changed and why, in the reader's terms.
- The decisions someone would otherwise undo.
- `Fixes found on the way:` as bullets, when the work turned up bugs elsewhere.
- Mention README or doc changes in one line at the end, not file by file.
- No file lists (git shows them), no "this commit", no commit-by-commit history of the session.

**Trailer**: end with any attribution lines this session is configured to add (for example a `Co-Authored-By:` line), after an empty line. Add none of your own beyond those.

## 4. Show it, then commit only if asked

Show the message in a code block. Commit only when the request says to commit; otherwise stop and ask.

Committing:

- Commit on the branch you are on (normally `main`). No new branch, no pull request, no push: pushing is the `commit-and-push` skill's job.
- Stage only the files of this commit (`git add <paths>`), never everything at once when the changes were split.
- Run `yarn -s verify && git commit -F - <<'EOF' … EOF`, so a failed check stops the commit. Never `--no-verify`.
- The pre-commit hook may reformat staged files; that is expected. Finish with `git log -1 --stat` and the branch's state.

## Examples

| Instead of                | Write                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------- |
| `filter bug + drawer css` | `filters: reset clears year bounds; detail drawer stays readable in dark theme`                   |
| `bugs with tooltip fixed` | `tooltips: stay inside the viewport on 390 px screens and hide on scroll`                         |
| `hooks added to the repo` | `agent hooks: format and lint after edits, typecheck on stop, guard for .env and --no-verify`     |
| `UI bug fixes`            | the bugs themselves: `year scrubber: active year stays centered when jumping from the filter bar` |
