#!/bin/bash
source "$(dirname "$0")/tool-input.sh"
case "$tool" in *read* | *view* | *list* | *search* | Read) exit 0 ;; esac
root=$(cd "$(dirname "$0")/../.." && pwd -P)
working_directory=$(jq -r '.cwd // empty' <<<"$input")
cd "$root" || exit 0

failures=""
while IFS= read -r file; do
  case "$file" in /*) ;; *) file="${working_directory:-$root}/$file" ;; esac
  [ -f "$file" ] && [ ! -L "$file" ] || continue
  file=$(realpath "$file") || continue
  case "$file" in
    "$root"/node_modules/* | "$root"/dist/* | "$root"/.git/* | "$root"/.vercel/* | */.env*) continue ;;
    "$root"/*) ;;
    *) continue ;;
  esac

  case "$file" in
    *.ts | *.tsx | *.js | *.mjs) linter=eslint ;;
    "$root"/src/*.css) linter=stylelint ;;
    *) linter="" ;;
  esac
  if [ -n "$linter" ]; then
    if ! errors=$("node_modules/.bin/$linter" --fix "$file" 2>&1); then
      failures="$failures
$errors"
    fi
  fi
  if ! errors=$(node_modules/.bin/prettier --write --ignore-unknown --log-level warn "$file" 2>&1); then
    failures="$failures
$errors"
  fi
done < <(tool_paths)

if [ -n "$failures" ]; then
  if [ "$1" = "--codex" ]; then
    jq -n --arg text "$failures" '{hookSpecificOutput: {hookEventName: "PostToolUse", additionalContext: $text}}'
  else
    jq -n --arg text "$failures" '{overwriteResult: $text}'
  fi
fi
exit 0
