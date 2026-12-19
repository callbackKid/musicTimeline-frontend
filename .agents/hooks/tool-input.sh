# Shared by the Antigravity and Codex tool hooks.
input=$(cat)
tool=$(jq -r '.tool_name // .toolCall.name // empty' <<<"$input")
command=$(jq -r '.tool_input.command // .tool_input.cmd // .toolCall.args.CommandLine // empty' <<<"$input")

tool_paths() {
  if [ "$tool" = apply_patch ]; then
    # Patch bodies can contain examples of blocked commands. Inspect only file headers.
    sed -nE 's/^\*\*\* ((Add|Update|Delete) File|Move to): (.+)$/\3/p' <<<"$command"
  else
    jq -r '(.tool_input // .toolCall.args) | (.file_path // .path // .Path // .AbsolutePath // .TargetFile // .FilePath // empty)' <<<"$input"
  fi
}
