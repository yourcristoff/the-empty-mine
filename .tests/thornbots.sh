#!/bin/sh
# Every level, the bonus levels and the endless night of Thornlight, side by side. sh .tests/thornbots.sh [runs]
cd "$(dirname "$0")/.."; r=${1:-6}; d=$(mktemp -d)
node .tests/thornbot.js 0 13 $r > $d/1 & node .tests/thornbot.js 14 23 $r > $d/2 & node .tests/thornbot.js 24 29 $r > $d/3 & (node .tests/thornbot.js bonus; node .tests/thornbot.js endless) > $d/4 & wait
cat $d/1 $d/2 $d/3 $d/4; rm -r $d
