#!/usr/bin/env bash
set -euo pipefail

# Chronicles of the Cinder Crown - One-Command Desktop Launcher (Track A4)
# Boots Godot 4.7 Forward+ unified desktop entry (DesktopMain -> LaunchMenu -> SeedWorldMain).
#
# Usage:
#   ./scripts/run-desktop.sh [--quick-play] [--quality Low|Medium|High|Ultra] [--rebake | --bake-all]
#                            [--debug-rust] [--skip-rust] [--skip-bake] [-- <extra Godot user args>]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
GODOT_DIR="$REPO_ROOT/godot"
RUST_DIR="$REPO_ROOT/rust"
CATALOG_DIR="$GODOT_DIR/assets/catalog"
CATALOG_MANIFEST="$CATALOG_DIR/catalog_manifest.json"
BAKE_SCRIPT="$REPO_ROOT/scripts/export/bake-catalog.mjs"

REBAKE=0
BAKE_ALL=0
SKIP_RUST=0
SKIP_BAKE=0
DEBUG_RUST=0
QUICK_PLAY=0
QUALITY_TIER=""
EXTRA_GODOT_ARGS=()
EXTRA_USER_ARGS=()
PARSING_USER_ARGS=0

print_usage() {
  cat <<'EOF'
Usage: ./scripts/run-desktop.sh [options] [-- <godot user args>]

Options:
  --quick-play                  Jump straight into SeedWorldMain (skip LaunchMenu)
  --quality Low|Medium|High|Ultra
                                Set initial RTX 30 desktop visual quality preset
  --rebake                      Force re-baking the seed_world asset catalog
  --bake-all                    Force baking the full asset catalog bundle
  --debug-rust                  Build debug profile for rust/seed_gdext instead of release
  --skip-rust                   Skip Rust GDExtension freshness check/build
  --skip-bake                   Skip asset catalog check/bake
  -h, --help                    Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  if [[ "$PARSING_USER_ARGS" -eq 1 ]]; then
    EXTRA_USER_ARGS+=("$1")
    shift
    continue
  fi
  case "$1" in
    --)
      PARSING_USER_ARGS=1
      shift
      ;;
    --quick-play)
      QUICK_PLAY=1
      shift
      ;;
    --quality)
      if [[ $# -lt 2 ]]; then
        echo "[run-desktop] ERROR: --quality requires an argument (Low|Medium|High|Ultra)" >&2
        exit 1
      fi
      QUALITY_TIER="$2"
      shift 2
      ;;
    --quality=*)
      QUALITY_TIER="${1#*=}"
      shift
      ;;
    --rebake)
      REBAKE=1
      shift
      ;;
    --bake-all)
      BAKE_ALL=1
      REBAKE=1
      shift
      ;;
    --debug-rust)
      DEBUG_RUST=1
      shift
      ;;
    --skip-rust)
      SKIP_RUST=1
      shift
      ;;
    --skip-bake)
      SKIP_BAKE=1
      shift
      ;;
    -h|--help)
      print_usage
      exit 0
      ;;
    *)
      EXTRA_GODOT_ARGS+=("$1")
      shift
      ;;
  esac
done

# ---------------------------------------------------------------------------
# 1. Check / Build Rust GDExtension (seed_gdext)
# ---------------------------------------------------------------------------
UNAME_S="$(uname -s)"
case "$UNAME_S" in
  Darwin)
    LIB_NAME="libseed_gdext.dylib"
    ;;
  Linux)
    LIB_NAME="libseed_gdext.so"
    ;;
  MINGW*|MSYS*|CYGWIN*)
    LIB_NAME="seed_gdext.dll"
    ;;
  *)
    LIB_NAME="libseed_gdext.so"
    ;;
esac

RELEASE_LIB="$RUST_DIR/target/release/$LIB_NAME"
DEBUG_LIB="$RUST_DIR/target/debug/$LIB_NAME"

is_rust_stale() {
  local target_lib="$1"
  if [[ ! -f "$target_lib" ]]; then
    return 0
  fi
  if [[ -n "$(find "$RUST_DIR/seed_core/src" "$RUST_DIR/seed_gdext/src" "$RUST_DIR/Cargo.toml" "$RUST_DIR/seed_core/Cargo.toml" "$RUST_DIR/seed_gdext/Cargo.toml" -type f -newer "$target_lib" 2>/dev/null | head -n 1)" ]]; then
    return 0
  fi
  return 1
}

if [[ "$SKIP_RUST" -eq 0 && -f "$RUST_DIR/Cargo.toml" ]]; then
  if command -v cargo >/dev/null 2>&1; then
    if [[ "$DEBUG_RUST" -eq 1 ]]; then
      if is_rust_stale "$DEBUG_LIB"; then
        echo "[run-desktop] Building Rust GDExtension (debug)..."
        cargo build --manifest-path "$RUST_DIR/Cargo.toml" -p seed_gdext
      else
        echo "[run-desktop] Rust GDExtension (debug) is up to date."
      fi
    else
      if is_rust_stale "$RELEASE_LIB"; then
        echo "[run-desktop] Building Rust GDExtension (release)..."
        cargo build --manifest-path "$RUST_DIR/Cargo.toml" --release -p seed_gdext
      else
        echo "[run-desktop] Rust GDExtension (release) is up to date."
      fi
      # Standard Godot CLI loads the *.debug library entry in seed_gdext.gdextension.
      # Sync the freshly built release library into target/debug when missing or older.
      if [[ -f "$RELEASE_LIB" ]]; then
        mkdir -p "$RUST_DIR/target/debug"
        if [[ ! -f "$DEBUG_LIB" || "$RELEASE_LIB" -nt "$DEBUG_LIB" ]]; then
          cp -f "$RELEASE_LIB" "$DEBUG_LIB"
        fi
      fi
    fi
  else
    echo "[run-desktop] WARNING: cargo not found; launching Godot in GDScript fallback mode."
  fi
fi

# ---------------------------------------------------------------------------
# 2. Check / Bake Exported Asset Catalog
# ---------------------------------------------------------------------------
if [[ "$SKIP_BAKE" -eq 0 ]]; then
  if [[ "$REBAKE" -eq 1 || ! -f "$CATALOG_MANIFEST" ]]; then
    if [[ -f "$BAKE_SCRIPT" ]] && command -v node >/dev/null 2>&1; then
      if grep -q -- "--bundle" "$BAKE_SCRIPT" 2>/dev/null; then
        BAKE_CMD=(node "$BAKE_SCRIPT")
        if [[ "$BAKE_ALL" -eq 1 ]]; then
          echo "[run-desktop] Baking full asset catalog (--all) -> godot/assets/catalog ..."
          BAKE_CMD+=(--all)
        else
          echo "[run-desktop] Baking asset catalog bundle 'seed_world' -> godot/assets/catalog ..."
          BAKE_CMD+=(--bundle seed_world)
        fi
        BAKE_CMD+=(--out "$CATALOG_DIR")
        if [[ "$REBAKE" -eq 1 ]]; then
          BAKE_CMD+=(--force)
        fi
        "${BAKE_CMD[@]}"
      else
        echo "[run-desktop] Notice: catalog baker CLI (--bundle) not merged yet; using bundled godot/assets/m1_samples/."
      fi
    else
      echo "[run-desktop] WARNING: node or bake-catalog.mjs unavailable; using bundled sample assets."
    fi
  else
    echo "[run-desktop] Exported asset catalog present at godot/assets/catalog/catalog_manifest.json."
  fi
fi

# ---------------------------------------------------------------------------
# 3. Locate Godot 4.7 Binary
# ---------------------------------------------------------------------------
find_godot_bin() {
  if [[ -n "${GODOT_BIN:-}" && -x "${GODOT_BIN}" ]]; then
    echo "$GODOT_BIN"
    return 0
  fi
  if command -v godot >/dev/null 2>&1; then
    command -v godot
    return 0
  fi
  for candidate in \
    "/Applications/Godot.app/Contents/MacOS/Godot" \
    "/opt/homebrew/bin/godot" \
    "/usr/local/bin/godot"; do
    if [[ -x "$candidate" ]]; then
      echo "$candidate"
      return 0
    fi
  done
  return 1
}

GODOT_EXE="$(find_godot_bin || true)"
if [[ -z "$GODOT_EXE" ]]; then
  echo "[run-desktop] ERROR: Godot 4.7 binary not found in PATH or /Applications/Godot.app." >&2
  echo "[run-desktop] Install Godot 4.7+ or set GODOT_BIN=/path/to/Godot." >&2
  exit 1
fi

# Ensure Godot global class cache exists before first interactive boot
if [[ ! -f "$GODOT_DIR/.godot/global_script_class_cache.cfg" ]]; then
  echo "[run-desktop] Running first-time Godot class & resource import..."
  "$GODOT_EXE" --headless --path "$GODOT_DIR" --import --quit
fi

# Build final user argument list
FINAL_USER_ARGS=()
if [[ "$QUICK_PLAY" -eq 1 ]]; then
  FINAL_USER_ARGS+=("--quick-play")
fi
if [[ -n "$QUALITY_TIER" ]]; then
  FINAL_USER_ARGS+=("--quality" "$QUALITY_TIER")
fi
if [[ ${#EXTRA_USER_ARGS[@]} -gt 0 ]]; then
  FINAL_USER_ARGS+=("${EXTRA_USER_ARGS[@]}")
fi

CMD=("$GODOT_EXE" --path "$GODOT_DIR")
if [[ ${#EXTRA_GODOT_ARGS[@]} -gt 0 ]]; then
  CMD+=("${EXTRA_GODOT_ARGS[@]}")
fi
if [[ ${#FINAL_USER_ARGS[@]} -gt 0 ]]; then
  CMD+=(-- "${FINAL_USER_ARGS[@]}")
fi

echo "[run-desktop] Launching: ${CMD[*]}"
exec "${CMD[@]}"
