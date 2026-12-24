#!/bin/bash
# P2/P3 run: ET-TS-03..07 on both Toolshop builds, through the Claude Code CLI login (no API key).
# Usage: run-p2.sh normal|with-bugs <charter numbers...>   e.g. run-p2.sh normal 06 03
# The two builds may run side by side: a with-bugs session waits until the baseline session of the same charter is stored.
cd "$(dirname "$0")/../.."
build=$1; shift
export ET_DRIVER=cli AGENT_SUITE=toolshop
for n in "$@"; do
  if [ "$build" = with-bugs ]; then
    for _ in $(seq 360); do grep -q "\"sessionId\": \"ET-TS-$n-normal-" results/et-toolshop.json && break; sleep 10; done
    grep -q "\"sessionId\": \"ET-TS-$n-normal-" results/et-toolshop.json || { echo "ET-TS-$n: no baseline session, skipped"; continue; }
  fi
  npx playwright test --config=playwright.config.et.ts --project="$build" -g "ET-TS-$n " --output="test-results/et-$build" 2>&1 | tee -a "results/et-logs/p2-toolshop-$build.log"
done
