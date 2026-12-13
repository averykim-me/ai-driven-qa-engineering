#!/bin/bash
# P1 run 2026-12-09: 18 sessions (ET-SD-01 standard_user/problem_user already done in the trial)
cd "$(dirname "$0")/../.."
sd() {
  npm run et:saucedemo -- --project=standard_user -g "ET-SD-0[23] "
  npm run et:saucedemo -- --project=problem_user -g "ET-SD-0[23] "
  npm run et:saucedemo -- --project=error_user --project=visual_user -g "\[P1\]"
}
ts() {
  npm run et:toolshop -- --project=normal -g "\[P1\]"
  npm run et:toolshop -- --project=with-bugs -g "\[P1\]"
}
rw() {
  npm run et:realworld -- --project=angular-demo -g "\[P1\]"
  npm run et:realworld -- --project=bondar-academy -g "\[P1\]"
}
sd > results/et-logs/p1-saucedemo.log 2>&1 &
ts > results/et-logs/p1-toolshop.log 2>&1 &
rw > results/et-logs/p1-realworld.log 2>&1 &
wait
grep -hE "✓|✘|passed|failed|Error" results/et-logs/p1-*.log
