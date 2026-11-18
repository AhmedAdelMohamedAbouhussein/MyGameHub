#!/usr/bin/env bash
# Simple wrapper: delegates directly to Python run_tests.py
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ -f "${DIR}/venv/Scripts/python.exe" ]; then
    exec "${DIR}/venv/Scripts/python.exe" "${DIR}/run_tests.py" "$@"
else
    exec "${DIR}/venv/bin/python" "${DIR}/run_tests.py" "$@"
fi
