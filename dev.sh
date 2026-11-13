#!/usr/bin/env bash

echo "=========================================="
echo "   Starting GameHub Development Stack"
echo "=========================================="

# 1. Start or Create the Redis Container
echo -e "\n[1/3] Checking Docker Redis container (redis-dev)..."
if docker ps -q -f "name=^/redis-dev$" | grep -q . 2>/dev/null || docker ps -q -f "name=^redis-dev$" | grep -q . 2>/dev/null; then
    echo "  -> redis-dev is already running on port 6379."
elif docker ps -a -q -f "name=^/redis-dev$" | grep -q . 2>/dev/null || docker ps -a -q -f "name=^redis-dev$" | grep -q . 2>/dev/null; then
    echo "  -> Starting existing redis-dev container..."
    docker start redis-dev
    echo "  -> redis-dev started."
else
    echo "  -> Creating and starting new redis-dev container on 6379:6379..."
    docker run -d --name redis-dev -p 6379:6379 redis:alpine
    echo "  -> redis-dev created and running on 6379:6379."
fi

# Cleanup child processes on exit (Ctrl+C)
cleanup() {
    echo -e "\n\nStopping dev servers..."
    kill $(jobs -p) 2>/dev/null || true
    wait 2>/dev/null || true
    echo "All services stopped."
}
trap cleanup SIGINT SIGTERM EXIT

# 2. Start Backend Dev Server
echo -e "\n[2/3] Starting Backend (http://localhost:8080)..."
(cd backend && npm run dev) &

# 3. Start Frontend Dev Server
echo -e "\n[3/3] Starting Frontend (http://localhost:5173)..."
(cd frontend && npm run dev) &

echo -e "\n=========================================="
echo "  All services running! Press Ctrl+C to stop."
echo "  - Redis:    localhost:6379 (redis-dev)"
echo "  - Backend:  http://localhost:8080"
echo "  - Frontend: http://localhost:5173"
echo "=========================================="

wait

