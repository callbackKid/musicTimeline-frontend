#!/usr/bin/env bash
# The CODE_STYLE.md and REVIEW.md rules that no tool enforces but a search can find. Each block
# prints its title and its matches (file:line: code); an empty block passed. The matches are
# candidates to read, not verdicts: SKILL.md, step 3, says how to judge each one.
#
# bash .agents/skills/audit-app/check-rules.sh
cd "$(git rev-parse --show-toplevel)" || exit 1

CODE='src'
INCLUDE=(--include='*.ts' --include='*.tsx')
DATA_FILES='src/entities/music/model/japaneseJazzArtists\.ts'
section() { printf '\n## %s\n' "$1"; }
search() { grep -rnE "${INCLUDE[@]}" "$@" $CODE; }
not_comment() { grep -vE '^[^:]+:[0-9]+:\s*(//|\*|/\*)'; }

section 'Naming: abbreviations in function, component and type names'
search '^(export )?(default )?(async )?(function|const|let|type|interface|class) +[a-zA-Z]*[a-z](Btn|Msg|Prev|Idx|Num|Cfg|Str|Arr|Obj|Res|Req|Err|Tmp|Val|Ctx|Elem|Txt|Img|Pic|Cnt|Calc|Init|Util|Mgr|Dict)([A-Z0-9]|\b)|^(export )?(default )?(function|const|type|interface) +(Btn|Msg)[A-Z]'

section 'Naming: boolean state that does not read as a fact (isX, hasX, needsX, a participle…)'
search 'const \[[a-z][A-Za-z]*, set[A-Za-z]*\] = useState(<boolean>)?\((true|false)\)' |
  grep -vE 'const \[(is|has|needs|can|should|show|was|did)[A-Z][A-Za-z]*,|const \[[a-zA-Z]*(ed|ing|Ready|Open|Visible|Busy|Done|On),'

section 'TypeScript: `as` casts per file (each needs a check on its line or the line above)'
search '[]A-Za-z0-9_)] as [A-Z({]' | grep -vE "$DATA_FILES" | not_comment |
  grep -vE ' as const\b|^[^:]+:[0-9]+:import |export \{' |
  awk -F: '{count[$1]++} END {for (file in count) printf "%4d  %s\n", count[file], file}' | sort -rn

section 'TypeScript: bare numbers in code (a limit or a delay needs a named constant)'
search '([^A-Za-z0-9_.#-]|^)[0-9]{3,}([^0-9a-zA-Z%_]|$)' | grep -vE "$DATA_FILES" | not_comment |
  grep -vE 'const [A-Z][A-Z0-9_]* =|[0-9]{4}-[0-9]{2}|\b(19|20)[0-9]{2}\b|\* 100\b|60000|86400000|\* 1000\b|/ 1000\b' |
  grep -E 'setTimeout|setInterval|slice\(|maxLength|width|height|[<>]=? [0-9]{3}'

section 'React: external links without rel="noopener noreferrer"'
search 'target="_blank"' | grep -v 'noopener noreferrer'

section 'Storage: localStorage outside src/shared/lib/storage.ts'
search 'localStorage|sessionStorage' | grep -v 'src/shared/lib/storage.ts'

section 'Storage: saved objects used without a check (load<T>(…) with no validation)'
search 'load<[^>]+>\(' | grep -vE 'load<(unknown|string|boolean|number)>|normalize|sanitize|as[A-Z]|Array\.isArray|typeof|function load'

section 'Comments: a one-line /** … */ or /* … */ (one line is //; JSX and CSS keep /* */)'
search '^\s*/\*.*\*/\s*$'

section 'Comments: eslint-disable without a reason on the same line, and silenced exhaustive-deps'
search 'eslint-disable' | grep -vE 'eslint-disable[a-z-]* [a-z@/-]+(, [a-z@/-]+)* -- .'
search 'eslint-disable.*exhaustive-deps'

section 'Styles: animations and transitions vs prefers-reduced-motion'
printf 'animation or transition rules: %s; reduced-motion blocks: %s\n' \
  "$(grep -rnE '^\s*(animation|transition)' src --include='*.css' | wc -l | tr -d ' ')" \
  "$(grep -rn 'prefers-reduced-motion' src --include='*.css' | wc -l | tr -d ' ')"

section 'Accessibility: title= on an HTML element other than <iframe> (tooltips use data-tooltip)'
search '<[a-z][a-z0-9]*\b[^>]*\btitle=' --include='*.tsx' | grep -v '<iframe'

section 'Dependencies: versions that are not exact'
node -e '
  const pkg = require("./package.json");
  for (const group of ["dependencies", "devDependencies"])
    for (const [name, version] of Object.entries(pkg[group] ?? {}))
      if (!/^\d+\.\d+\.\d+$/.test(version)) console.log(`${group}: ${name} ${version}`);'

section 'REVIEW: helpers defined in more than one file (duplicated code)'
grep -rhoE "${INCLUDE[@]}" '^(export )?(const|function) [a-z][A-Za-z]+' src |
  sed -E 's/^(export )?(const|function) //' | sort | uniq -d |
  grep -vE '^(handler|subscribe|listeners|current|text|row|copy|report|state|value|done|label|key|data|lines|out|list|items|base)$' |
  while read -r name; do
    printf '%s: %s\n' "$name" "$(grep -rlE "${INCLUDE[@]}" "^(export )?(const|function) $name\b" src | tr '\n' ' ')"
  done

section 'REVIEW: user data put into a URL without encodeURIComponent'
search '(fetch\(|href=\{?|url *=|src=\{?)`[^`]*\$\{' | grep -vE 'encodeURIComponent|\$\{(url|API_URL|BASE_URL)\}'
