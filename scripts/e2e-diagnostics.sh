#!/usr/bin/env bash
# e2e-diagnostics.sh: record what Liferay did with the deployed fragment ZIPs.
#
#   e2e-diagnostics.sh environment <project> <project-path> <out-dir> [liferay-version]
#       LDM version, Liferay version and image, and the extra OSGi modules
#       present in osgi/modules (LDM installs workaround bundles there).
#   e2e-diagnostics.sh deploy <project> <project-path> <out-dir> <label>
#       Lists deploy/ on the host and inside the container, and where the
#       container's auto-deploy folder points. Files still present after the
#       wait were never picked up; files gone with no collections registered
#       were picked up and dropped.
#   e2e-diagnostics.sh logs <project> <out-dir>
#       Saves the full Liferay container log and extracts the auto-deploy,
#       fragment-import, warning and error lines.
#
# Local Docker only. Every command is best effort and never fails the run.
# Output goes to <out-dir> and, when running in GitHub Actions, a summary is
# appended to the job summary.

set -u

MODE="${1:-}"
PROJECT="${2:-}"

summary() {
    if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
        printf '%s\n' "$@" >> "$GITHUB_STEP_SUMMARY"
    fi
}

in_container() {
    docker exec "$PROJECT" sh -c "$1" 2>&1
}

case "$MODE" in
environment)
    PROJECT_PATH="$3"
    OUT="$4"
    mkdir -p "$OUT"
    FILE="$OUT/environment.txt"
    LDM_VER=$(ldm version --no-color --no-unicode 2>/dev/null | head -n 1 || true)
    LR_VER="${5:-unknown}"
    IMAGE=$(docker inspect "$PROJECT" --format '{{.Config.Image}}' 2>/dev/null || true)
    HOST_MODULES=$(ls -la "$PROJECT_PATH/osgi/modules" 2>&1 || true)
    CONTAINER_MODULES=$(in_container 'ls -la /opt/liferay/osgi/modules' || true)
    {
        echo "LDM version:     ${LDM_VER:-unknown}"
        echo "Liferay version: ${LR_VER}"
        echo "Liferay image:   ${IMAGE:-unknown}"
        echo ""
        echo "== Host: $PROJECT_PATH/osgi/modules"
        echo "$HOST_MODULES"
        echo ""
        echo "== Container: /opt/liferay/osgi/modules"
        echo "$CONTAINER_MODULES"
    } > "$FILE"
    MODULE_NAMES=$(echo "$CONTAINER_MODULES" | awk '/\.jar$/ {print $NF}' | paste -sd ' ' -)
    if [ -z "$MODULE_NAMES" ]; then
        MODULE_NAMES=$(echo "$HOST_MODULES" | awk '/\.jar$/ {print $NF}' | paste -sd ' ' -)
    fi
    echo "  -> [DIAG] LDM: ${LDM_VER:-unknown} | Liferay: ${LR_VER} | Image: ${IMAGE:-unknown}"
    echo "  -> [DIAG] Extra OSGi modules: ${MODULE_NAMES:-none}"
    summary "### E2E environment" "" \
        "| Item | Value |" "| :-- | :-- |" \
        "| LDM | ${LDM_VER:-unknown} |" \
        "| Liferay | ${LR_VER} |" \
        "| Image | ${IMAGE:-unknown} |" \
        "| Extra OSGi modules | ${MODULE_NAMES:-none} |" ""
    ;;

deploy)
    PROJECT_PATH="$3"
    OUT="$4"
    LABEL="${5:-snapshot}"
    mkdir -p "$OUT"
    FILE="$OUT/deploy-${LABEL}.txt"
    HOST_LIST=$(ls -la "$PROJECT_PATH/deploy" 2>&1 || true)
    {
        echo "== $(date -u +%Y-%m-%dT%H:%M:%SZ) ($LABEL)"
        echo ""
        echo "== Host: $PROJECT_PATH/deploy"
        echo "$HOST_LIST"
        echo ""
        echo "== Container: /mnt/liferay/deploy"
        in_container 'ls -la /mnt/liferay/deploy'
        echo ""
        echo "== Container: /opt/liferay/deploy (the auto-deploy folder)"
        in_container 'ls -ld /opt/liferay/deploy; readlink -f /opt/liferay/deploy; ls -la /opt/liferay/deploy/'
        echo ""
        echo "== Container: /opt/liferay/osgi/client-extensions"
        in_container 'ls -la /opt/liferay/osgi/client-extensions'
    } > "$FILE"
    REMAINING=$(echo "$HOST_LIST" | grep -cE '\.(zip|jar|war)$' || true)
    echo "  -> [DIAG] deploy/ ($LABEL): ${REMAINING} artefact(s) still waiting. Full listing: $FILE"
    summary "### deploy/ ($LABEL)" "" \
        "${REMAINING} artefact(s) still in deploy/ (still present = never picked up)." "" \
        '```' "$(echo "$HOST_LIST" | head -n 80)" '```' ""
    ;;

logs)
    OUT="$3"
    mkdir -p "$OUT"
    FULL="$OUT/liferay.log"
    docker logs "$PROJECT" > "$FULL" 2>&1 || true
    grep -nE 'AutoDeploy|auto-deploy|auto deploy|Processing .*\.(zip|jar|war)|[Ff]ragment|liferay-deploy-fragments|FileInstaller|BatchEngine|ClientExtension' \
        "$FULL" > "$OUT/liferay-deploy-lines.log" 2>/dev/null || true
    grep -nE ' (ERROR|WARN) |Exception' "$FULL" > "$OUT/liferay-problems.log" 2>/dev/null || true
    DEPLOY_COUNT=$(wc -l < "$OUT/liferay-deploy-lines.log" | tr -d ' ')
    PROBLEM_COUNT=$(wc -l < "$OUT/liferay-problems.log" | tr -d ' ')
    echo "  -> [DIAG] Liferay log: $(wc -l < "$FULL" | tr -d ' ') lines, ${DEPLOY_COUNT} auto-deploy/fragment lines, ${PROBLEM_COUNT} WARN/ERROR/exception lines."
    echo "  -> [DIAG] Auto-deploy and fragment lines (first 40):"
    head -n 40 "$OUT/liferay-deploy-lines.log" | cut -c1-300 | sed 's/^/       /'
    summary "### Liferay log" "" \
        "${DEPLOY_COUNT} auto-deploy/fragment lines, ${PROBLEM_COUNT} WARN/ERROR/exception lines (full log in the diagnostics artifact)." "" \
        '```' "$(head -n 60 "$OUT/liferay-deploy-lines.log" | cut -c1-300)" '```' ""
    ;;

*)
    echo "Usage: $0 environment|deploy|logs <project> ..." >&2
    exit 2
    ;;
esac

exit 0
