#!/usr/bin/env bash
# 실제 cmux 안에서 N칸 격자를 만들고 균등 분할까지 확인한 뒤 임시 탭을 닫는다.
set -euo pipefail
cd "$(dirname "$0")/.."
SHAPE="${1:-3x2}"
BACK="${2:-}"
out="$(./bin/cmux-tiler.ts grid "$SHAPE" --name "tiler-smoke" 2>&1 | grep -v -E 'Warning|Reparsing|eliminate|trace-warnings')"
echo "$out"
ws="$(echo "$out" | grep -o 'workspace:[0-9]*' | tail -1)"
trap './bin/cmux-tiler.ts close "$ws" >/dev/null 2>&1; [ -n "$BACK" ] && cmux select-workspace --workspace "$BACK" >/dev/null 2>&1' EXIT
echo "$out" | grep -q "균등 완료" && echo "PASS $SHAPE"
