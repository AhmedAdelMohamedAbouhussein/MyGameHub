#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
JMETER_VERSION="5.6.3"
JMETER_DIR="$SCRIPT_DIR/apache-jmeter-$JMETER_VERSION"
RESULTS_DIR="$SCRIPT_DIR/results"

THREADS="${1:-25}"
RAMPUP="${2:-10}"
LOOPS="${3:-3}"

# Locate or download Apache JMeter
if command -v jmeter >/dev/null 2>&1; then
    JMETER_BIN="jmeter"
elif [ -x "$JMETER_DIR/bin/jmeter" ]; then
    JMETER_BIN="$JMETER_DIR/bin/jmeter"
else
    echo "[INFO] Apache JMeter not found. Downloading JMeter $JMETER_VERSION..."
    ARCHIVE="$SCRIPT_DIR/apache-jmeter-$JMETER_VERSION.tgz"
    curl -fL "https://archive.apache.org/dist/jmeter/binaries/apache-jmeter-$JMETER_VERSION.tgz" -o "$ARCHIVE"
    tar -xzf "$ARCHIVE" -C "$SCRIPT_DIR"
    rm -f "$ARCHIVE"
    JMETER_BIN="$JMETER_DIR/bin/jmeter"
fi

rm -rf "$RESULTS_DIR"
mkdir -p "$RESULTS_DIR"

echo "======================================================="
echo "  GameHub JMeter Stress Test"
echo "  Threads: $THREADS | Ramp-up: ${RAMPUP}s | Loops: $LOOPS"
echo "======================================================="

"$JMETER_BIN" -n \
    -t "$SCRIPT_DIR/GameHub_Stress_Test.jmx" \
    -Jthreads="$THREADS" \
    -Jrampup="$RAMPUP" \
    -Jloops="$LOOPS" \
    -l "$RESULTS_DIR/results.jtl" \
    -e -o "$RESULTS_DIR/html_report"

echo ""
echo "[DONE] JMeter HTML Dashboard Report generated at:"
echo "  $RESULTS_DIR/html_report/index.html"
