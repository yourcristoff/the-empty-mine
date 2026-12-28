#!/bin/sh
# All browser checks of Thornlight, three at a time so the computer keeps up
cd "$(dirname "$0")/.."; printf '%s\n' touch save pages bonus "level 0 9" "level 10 19" "level 20 29" | xargs -P 3 -I{} sh -c 'timeout 170 node .tests/thorn.js {} || echo "{}: FAILED"'
