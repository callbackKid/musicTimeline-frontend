#!/bin/bash
source "$(dirname "$0")/tool-input.sh"
client=$1

deny() {
  if [ "$client" = "--codex" ]; then
    jq -n --arg reason "$1" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: $reason}}'
  else
    jq -n --arg reason "$1" '{decision: "deny", reason: $reason}'
  fi
  exit 0
}

# Check each match separately so a reference to .env.example cannot hide a private path.
guard_private_paths() {
  if grep -oE '(^|[^[:alnum:]_.-])\.env([.][[:alnum:]_.-]+)?' <<<"$1" | grep -qvE '\.env\.example$'; then
    deny "Private environment files are off limits."
  fi
  if grep -qE '(^|[^[:alnum:]_.-])\.vercel(/|[^[:alnum:]_.-]|$)' <<<"$1"; then
    deny "Keep local Vercel project metadata private."
  fi
}

if [ "$tool" != apply_patch ] && [ -n "$command" ]; then
  guard_private_paths "$command"
  if grep -qE '(^|[[:space:];|&])git[[:space:]][^;&|]*--no-verify|HUSKY=0' <<<"$command"; then
    deny "Run the Git hooks and fix any reported errors."
  fi
  if grep -qE '(^|[[:space:];|&])git[[:space:]]([^;&|]*[[:space:]])?push[[:space:]]([^;&|]*[[:space:]])?(--force([=-]|[[:space:]]|$)|-[a-zA-Z]*f|\+)' <<<"$command"; then
    deny "Force pushes can overwrite remote history. Use a normal push."
  fi
  if grep -qE '(^|[[:space:];|&])git[[:space:]]([^;&|]*[[:space:]])?reset[[:space:]]([^;&|]*[[:space:]])?--hard([[:space:]]|$)' <<<"$command"; then
    deny "A hard reset can discard local changes."
  fi
  exit 0
fi

while IFS= read -r path; do
  guard_private_paths "$path"
  case "$tool" in *read* | *view* | Read) continue ;; esac
  case "/$path" in
    */yarn.lock) deny "Regenerate yarn.lock with Yarn." ;;
    */dist/* | */node_modules/*) deny "Edit the source and rebuild generated files." ;;
  esac
done < <(tool_paths)
exit 0
