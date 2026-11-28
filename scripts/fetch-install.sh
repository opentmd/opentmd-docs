#!/usr/bin/env bash
# Fetch the CLI installer served at https://www.opentmd.com/install.sh.
#
# The installer is owned by the opentmd/opentmd repo. In CI it is copied from a
# checkout of that repo (OPENTMD_SRC_ROOT); locally it is fetched from GitHub.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
out="$ROOT/scripts/install.sh"

if [[ -n ${OPENTMD_SRC_ROOT:-} && -f ${OPENTMD_SRC_ROOT}/scripts/install.sh ]]; then
  cp "${OPENTMD_SRC_ROOT}/scripts/install.sh" "$out"
else
  curl -fsSL https://raw.githubusercontent.com/opentmd/opentmd/main/scripts/install.sh -o "$out"
fi
chmod +x "$out"
echo "install.sh → $out"
