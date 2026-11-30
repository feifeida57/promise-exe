#!/bin/sh
# Kiro Crew "Stop" hook for PROMISE.EXE (registered on the Kiro Crew Hooks page; see stop-quality-gate.json).
# When an agent turn ends with uncommitted changes under src/ or tests/, run the typecheck and the
# test suite. If either fails, print {"decision":"block","reason":...} so Kiro Crew keeps the agent
# working instead of letting it stop on red tests.
cd "$(dirname "$0")/../.." || exit 0
# Plain text for the agent: no ANSI colour codes in the reason.
export NO_COLOR=1 FORCE_COLOR=0

# Hooks get a minimal PATH; find node if it is not on it.
if ! command -v npx >/dev/null 2>&1; then
  for dir in "$HOME"/.nvm/versions/node/*/bin /opt/homebrew/bin /usr/local/bin; do
    [ -x "$dir/npx" ] && PATH="$dir:$PATH"
  done
  export PATH
fi

# Nothing changed (tracked or new files) since the last commit: nothing to check.
[ -z "$(git status --porcelain -- src tests 2>/dev/null)" ] && exit 0

if output=$(npx tsc --noEmit 2>&1 && npx vitest run 2>&1); then
  exit 0
fi

printf '%s\n' "$output" | tail -n 30 | node -e '
let text = "";
process.stdin.on("data", (chunk) => (text += chunk));
process.stdin.on("end", () => {
  process.stdout.write(JSON.stringify({
    decision: "block",
    reason: "PROMISE.EXE quality gate: the typecheck or the tests failed after your changes. Fix them before you finish.\n\n" + text,
  }));
});'
exit 0
