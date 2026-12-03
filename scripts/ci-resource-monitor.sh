#!/usr/bin/env bash
# ci-resource-monitor.sh — sample memory and disk usage during a CI job.
#
#   scripts/ci-resource-monitor.sh start <log-file>   # begin sampling in the background
#   scripts/ci-resource-monitor.sh report <log-file>  # stop sampling and print a summary
#
# Used by the GitHub-hosted E2E workflow to measure how much of the runner the
# Liferay stack (Liferay, sidecar Elasticsearch, PostgreSQL) and Playwright use.
# The summary is also appended to $GITHUB_STEP_SUMMARY when it is set.

set -u

ACTION="${1:-}"
LOG="${2:-resource-usage.log}"
PID_FILE="${LOG}.pid"
INTERVAL="${MONITOR_INTERVAL:-15}"

sample() {
    while true; do
        local ts mem_total mem_used swap_used disk_used disk_size
        ts=$(date -u +%Y-%m-%dT%H:%M:%SZ)
        read -r mem_total mem_used < <(free -m | awk '/^Mem:/ {print $2, $3}')
        swap_used=$(free -m | awk '/^Swap:/ {print $3}')
        read -r disk_size disk_used < <(df -BM --output=size,used / | awk 'NR==2 {gsub("M",""); print $1, $2}')
        echo "SAMPLE ${ts} mem_used_mb=${mem_used} mem_total_mb=${mem_total} swap_used_mb=${swap_used:-0} disk_used_mb=${disk_used} disk_size_mb=${disk_size}"
        docker stats --no-stream --format 'CONTAINER {{.Name}} {{.MemUsage}} {{.CPUPerc}}' 2>/dev/null \
            | sed "s|^CONTAINER |CONTAINER ${ts} |"
        sleep "$INTERVAL"
    done
}

case "$ACTION" in
    start)
        : > "$LOG"
        sample >> "$LOG" 2>&1 &
        echo $! > "$PID_FILE"
        echo "Resource monitor started (pid $(cat "$PID_FILE"), every ${INTERVAL}s) -> $LOG"
        ;;
    report)
        if [ -f "$PID_FILE" ]; then
            kill "$(cat "$PID_FILE")" 2>/dev/null || true
            rm -f "$PID_FILE"
        fi
        if ! grep -q '^SAMPLE' "$LOG" 2>/dev/null; then
            echo "No resource samples recorded in $LOG."
            exit 0
        fi
        summary=$(
            awk '
                /^SAMPLE/ {
                    n++
                    for (i = 3; i <= NF; i++) { split($i, kv, "="); v[kv[1]] = kv[2] + 0 }
                    if (v["mem_used_mb"] > mem) { mem = v["mem_used_mb"]; mem_at = $2 }
                    if (v["swap_used_mb"] > swap) swap = v["swap_used_mb"]
                    if (v["disk_used_mb"] > disk) disk = v["disk_used_mb"]
                    if (n == 1) disk_start = v["disk_used_mb"]
                    total = v["mem_total_mb"]; size = v["disk_size_mb"]
                }
                END {
                    printf "| Metric | Value |\n| :-- | :-- |\n"
                    printf "| Samples | %d |\n", n
                    printf "| Peak memory used | %d MB of %d MB (%.0f%%) at %s |\n", mem, total, 100 * mem / total, mem_at
                    printf "| Peak swap used | %d MB |\n", swap
                    printf "| Disk used at first sample | %d MB of %d MB |\n", disk_start, size
                    printf "| Peak disk used | %d MB of %d MB (%.0f%%) |\n", disk, size, 100 * disk / size
                }' "$LOG"
        )
        containers=$(
            awk '
                /^CONTAINER/ {
                    name = $3; use = $4; unit = use
                    gsub(/[0-9.]/, "", unit); val = use; gsub(/[A-Za-z]/, "", val)
                    mb = (unit == "GiB") ? val * 1024 : (unit == "KiB" ? val / 1024 : val)
                    if (mb > peak[name]) peak[name] = mb
                }
                END {
                    if (length(peak) == 0) exit
                    printf "\n| Container | Peak memory |\n| :-- | :-- |\n"
                    for (c in peak) printf "| %s | %d MB |\n", c, peak[c]
                }' "$LOG"
        )
        report="### Runner resource usage
${summary}
${containers}"
        echo "$report"
        if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
            echo "$report" >> "$GITHUB_STEP_SUMMARY"
        fi
        ;;
    *)
        echo "Usage: $0 start|report <log-file>" >&2
        exit 2
        ;;
esac
