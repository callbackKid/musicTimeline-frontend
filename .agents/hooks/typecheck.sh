#!/bin/bash
# When the agent is about to finish a turn: typecheck the project. On errors, the agent is sent
# back to fix them instead of stopping. Runs only when TypeScript files have uncommitted changes.
cd "$(dirname "$0")/../.." || exit 0
input=$(cat)
# a second stop after being sent back once: let it end, so a stuck error can't loop forever
[ "$(jq -r '.stop_hook_active // .continuationActive // false' <<<"$input")" = "true" ] && exit 0
[ "$(jq -r '.terminationReason // "NO_TOOL_CALL"' <<<"$input")" = "NO_TOOL_CALL" ] || exit 0
git status --porcelain --untracked-files=all | grep -qE '\.(ts|tsx)$' || exit 0

if [ -f .nvmrc ]; then
  nvm_dir="${NVM_DIR:-$HOME/.nvm}"
  nvm_node_bin="$nvm_dir/versions/node/v$(tr -d '[:space:]' < .nvmrc)/bin"
  [ -d "$nvm_node_bin" ] && PATH="$nvm_node_bin:$PATH"
fi

if ! errors=$(yarn -s typecheck 2>&1); then
  decision=continue
  [ "$1" = "--codex" ] && decision=block
  jq -n --arg decision "$decision" --arg reason "yarn typecheck failed. Fix these errors before finishing:
$errors" '{decision: $decision, reason: $reason}'
fi
exit 0
