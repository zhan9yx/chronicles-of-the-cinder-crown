#!/usr/bin/env bash
set -euo pipefail

# Chronicles of the Cinder Crown - Cross-Platform Desktop Launcher (v0.7.0)
# Boots Godot >= 4.7 Forward+ unified desktop entry (DesktopMain -> LaunchMenu -> SeedWorldMain)
# on macOS Apple Silicon (Metal) and Linux / Windows Git-Bash RTX 30-series (Vulkan / D3D12).
#
# Usage:
#   ./scripts/run-desktop.sh [--quick-play] [--quality Low|Medium|High|Ultra]
#                            [--build-rust | --debug-rust | --skip-rust]
#                            [--bake-all | --rebake | --skip-bake]
#                            [--preflight-only] [-- <extra Godot user args>]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
GODOT_DIR="$REPO_ROOT/godot"
RUST_DIR="$REPO_ROOT/rust"
CATALOG_DIR="$GODOT_DIR/assets/catalog"
CATALOG_MANIFEST="$CATALOG_DIR/catalog_manifest.json"
BAKE_SCRIPT="$REPO_ROOT/scripts/export/bake-catalog.mjs"
CATALOG_TOTAL_EXPECTED=2801

BUILD_RUST=0
DEBUG_RUST=0
SKIP_RUST=0
REBAKE=0
BAKE_ALL=0
SKIP_BAKE=0
QUICK_PLAY=0
PREFLIGHT_ONLY=0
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
                                Set initial desktop visual quality preset
  --build-rust                  Build rust/seed_gdext (release) and sync into target/debug
  --debug-rust                  Build rust/seed_gdext (debug profile)
  --skip-rust                   Skip Rust GDExtension check/build
  --bake-all                    Bake full 2,801-asset catalog via npm run godot:bake-all
  --rebake                      Force re-baking the seed_world asset catalog bundle
  --skip-bake                   Skip asset catalog bake check
  --preflight-only              Run diagnostics and exit without launching Godot GUI
  -h, --help                    Show this help message

Examples:
  ./scripts/run-desktop.sh
  ./scripts/run-desktop.sh --build-rust --quick-play --quality High
  ./scripts/run-desktop.sh -- --visual-tour=v07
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
    --build-rust)
      BUILD_RUST=1
      shift
      ;;
    --debug-rust)
      BUILD_RUST=1
      DEBUG_RUST=1
      shift
      ;;
    --skip-rust)
      SKIP_RUST=1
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
    --skip-bake)
      SKIP_BAKE=1
      shift
      ;;
    --preflight-only)
      PREFLIGHT_ONLY=1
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
# 0. Platform & Host Pre-Flight Detection (macOS Apple Silicon / Linux / Windows Git-Bash)
# ---------------------------------------------------------------------------
UNAME_S="$(uname -s 2>/dev/null || echo Unknown)"
UNAME_M="$(uname -m 2>/dev/null || echo unknown)"
PLATFORM_LABEL="Linux"
LIB_NAME="libseed_gdext.so"
IS_WINDOWS=0

case "$UNAME_S" in
  Darwin)
    PLATFORM_LABEL="macOS"
    LIB_NAME="libseed_gdext.dylib"
    ;;
  Linux)
    PLATFORM_LABEL="Linux"
    LIB_NAME="libseed_gdext.so"
    ;;
  MINGW*|MSYS*|CYGWIN*)
    PLATFORM_LABEL="Windows (Git-Bash)"
    LIB_NAME="seed_gdext.dll"
    IS_WINDOWS=1
    ;;
  *)
    PLATFORM_LABEL="$UNAME_S"
    LIB_NAME="libseed_gdext.so"
    ;;
esac

echo "[run-desktop] Pre-flight: $PLATFORM_LABEL ($UNAME_M) | Repo: $REPO_ROOT"

# ---------------------------------------------------------------------------
# 1. Auto-Detect Godot >= 4.7 Binary (Respecting GODOT_BIN)
# ---------------------------------------------------------------------------
godot_version_string() {
  local bin="$1"
  "$bin" --version 2>/dev/null | head -n 1 | tr -d '\r' || true
}

godot_version_meets_min() {
  local ver="$1"
  local maj min
  if [[ "$ver" =~ ^([0-9]+)\.([0-9]+) ]]; then
    maj="${BASH_REMATCH[1]}"
    min="${BASH_REMATCH[2]}"
    if (( maj > 4 || (maj == 4 && min >= 7) )); then
      return 0
    fi
  fi
  return 1
}

find_godot_bin() {
  local cand ver

  if [[ -n "${GODOT_BIN:-}" ]]; then
    if [[ -x "${GODOT_BIN}" ]]; then
      echo "$GODOT_BIN"
      return 0
    fi
    echo "[run-desktop] ERROR: GODOT_BIN is set to '$GODOT_BIN' but is not executable." >&2
    return 1
  fi

  local candidates=()
  for name in godot4 godot godot4.exe godot.exe; do
    if command -v "$name" >/dev/null 2>&1; then
      candidates+=("$(command -v "$name")")
    fi
  done

  if [[ "$UNAME_S" == "Darwin" ]]; then
    candidates+=(
      "/Applications/Godot.app/Contents/MacOS/Godot"
      "$HOME/Applications/Godot.app/Contents/MacOS/Godot"
      "/opt/homebrew/bin/godot"
      "/usr/local/bin/godot"
    )
    local app_bin
    for app_bin in /Applications/Godot*.app/Contents/MacOS/Godot "$HOME"/Applications/Godot*.app/Contents/MacOS/Godot; do
      if [[ -x "$app_bin" ]]; then
        candidates+=("$app_bin")
      fi
    done
  elif [[ "$IS_WINDOWS" -eq 1 ]]; then
    local win_bin
    for win_bin in \
      "/c/Program Files/Godot"/Godot*.exe \
      "/c/Tools/Godot"/Godot*.exe \
      "$HOME/AppData/Local/Programs/Godot"/Godot*.exe \
      "$HOME/scoop/shims/godot.exe"; do
      if [[ -x "$win_bin" ]]; then
        candidates+=("$win_bin")
      fi
    done
  else
    candidates+=(
      "/usr/bin/godot4"
      "/usr/bin/godot"
      "/usr/local/bin/godot4"
      "/usr/local/bin/godot"
      "$HOME/.local/bin/godot"
    )
  fi

  local fallback=""
  for cand in "${candidates[@]}"; do
    [[ -n "$cand" && -x "$cand" ]] || continue
    ver="$(godot_version_string "$cand")"
    if godot_version_meets_min "$ver"; then
      echo "$cand"
      return 0
    fi
    if [[ -z "$fallback" && -n "$ver" ]]; then
      fallback="$cand"
    fi
  done

  if [[ -n "$fallback" ]]; then
    echo "$fallback"
    return 0
  fi
  return 1
}

GODOT_EXE="$(find_godot_bin || true)"
if [[ -z "$GODOT_EXE" ]]; then
  echo "[run-desktop] ERROR: Godot >= 4.7 binary not found in PATH or standard install locations." >&2
  echo "[run-desktop] Install Godot 4.7+ or set GODOT_BIN=/path/to/Godot." >&2
  exit 1
fi

GODOT_VER="$(godot_version_string "$GODOT_EXE")"
if ! godot_version_meets_min "$GODOT_VER"; then
  echo "[run-desktop] ERROR: Detected Godot version '${GODOT_VER:-unknown}' at '$GODOT_EXE', but >= 4.7 is required." >&2
  echo "[run-desktop] Point GODOT_BIN to a Godot 4.7+ executable and re-run." >&2
  exit 1
fi
echo "[run-desktop] Godot: $GODOT_VER ($GODOT_EXE)"

# ---------------------------------------------------------------------------
# 2. Verify / Build Rust GDExtension (libseed_gdext)
# ---------------------------------------------------------------------------
RELEASE_LIB="$RUST_DIR/target/release/$LIB_NAME"
DEBUG_LIB="$RUST_DIR/target/debug/$LIB_NAME"
BUILD_ONE_LINER="cargo build --release --manifest-path rust/Cargo.toml -p seed_gdext && mkdir -p rust/target/debug && cp -f rust/target/release/$LIB_NAME rust/target/debug/$LIB_NAME"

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
  if [[ "$BUILD_RUST" -eq 1 ]]; then
    if ! command -v cargo >/dev/null 2>&1; then
      echo "[run-desktop] ERROR: --build-rust requested but 'cargo' was not found in PATH." >&2
      exit 1
    fi
    if [[ "$DEBUG_RUST" -eq 1 ]]; then
      echo "[run-desktop] Building Rust GDExtension (debug)..."
      cargo build --manifest-path "$RUST_DIR/Cargo.toml" -p seed_gdext
    else
      echo "[run-desktop] Building Rust GDExtension (release)..."
      cargo build --release --manifest-path "$RUST_DIR/Cargo.toml" -p seed_gdext
      if [[ -f "$RELEASE_LIB" ]]; then
        mkdir -p "$RUST_DIR/target/debug"
        cp -f "$RELEASE_LIB" "$DEBUG_LIB"
      fi
    fi
  fi

  # Sync existing release library into target/debug because Godot CLI loads *.debug entries.
  if [[ -f "$RELEASE_LIB" ]]; then
    mkdir -p "$RUST_DIR/target/debug"
    if [[ ! -f "$DEBUG_LIB" || "$RELEASE_LIB" -nt "$DEBUG_LIB" ]]; then
      cp -f "$RELEASE_LIB" "$DEBUG_LIB"
    fi
  fi

  if [[ -f "$DEBUG_LIB" ]]; then
    if is_rust_stale "$DEBUG_LIB"; then
      echo "[run-desktop] Rust GDExtension: PRESENT ($LIB_NAME; sources newer - pass --build-rust to rebuild)"
    else
      echo "[run-desktop] Rust GDExtension: READY (rust/target/debug/$LIB_NAME)"
    fi
  else
    echo "[run-desktop] Rust GDExtension: MISSING (rust/target/debug/$LIB_NAME) - launching in GDScript fallback"
    echo "[run-desktop] Build & sync in 1 command (or re-run with --build-rust):"
    echo "  $BUILD_ONE_LINER"
  fi
fi

# ---------------------------------------------------------------------------
# 3. Check / Bake Exported Asset Catalog (N / 2,801 Baked GLBs)
# ---------------------------------------------------------------------------
count_baked_glbs() {
  if [[ -d "$CATALOG_DIR" ]]; then
    find -L "$CATALOG_DIR" -maxdepth 4 -type f -name '*.glb' 2>/dev/null | wc -l | tr -d '[:space:]'
  else
    echo "0"
  fi
}

if [[ "$SKIP_BAKE" -eq 0 ]]; then
  if [[ "$BAKE_ALL" -eq 1 ]]; then
    if [[ -f "$REPO_ROOT/package.json" ]] && grep -q '"godot:bake-all"' "$REPO_ROOT/package.json" 2>/dev/null && command -v npm >/dev/null 2>&1; then
      echo "[run-desktop] Baking full catalog via npm run godot:bake-all ..."
      (cd "$REPO_ROOT" && npm run godot:bake-all)
    elif [[ -f "$BAKE_SCRIPT" ]] && command -v node >/dev/null 2>&1; then
      echo "[run-desktop] Baking full catalog (node scripts/export/bake-catalog.mjs --all) ..."
      node "$BAKE_SCRIPT" --all --out "$CATALOG_DIR" --force
    else
      echo "[run-desktop] WARNING: npm/node or bake-catalog.mjs unavailable; skipping --bake-all." >&2
    fi
  elif [[ "$REBAKE" -eq 1 ]]; then
    if [[ -f "$BAKE_SCRIPT" ]] && command -v node >/dev/null 2>&1; then
      echo "[run-desktop] Re-baking seed_world catalog bundle -> godot/assets/catalog ..."
      node "$BAKE_SCRIPT" --bundle seed_world --out "$CATALOG_DIR" --force
    else
      echo "[run-desktop] WARNING: node or bake-catalog.mjs unavailable; skipping --rebake." >&2
    fi
  fi
fi

BAKED_GLB_COUNT="$(count_baked_glbs)"
if [[ -f "$CATALOG_MANIFEST" ]]; then
  echo "[run-desktop] Baked Catalog: $BAKED_GLB_COUNT / 2,801 baked GLBs (manifest present; use --bake-all for full catalog)"
else
  echo "[run-desktop] Baked Catalog: $BAKED_GLB_COUNT / 2,801 baked GLBs (unbaked; run with --bake-all or --rebake to populate)"
fi

if [[ "$PREFLIGHT_ONLY" -eq 1 ]]; then
  echo "[run-desktop] Pre-flight check complete (--preflight-only)."
  exit 0
fi

# Ensure Godot global class cache exists before first interactive boot (strictly headless).
if [[ ! -f "$GODOT_DIR/.godot/global_script_class_cache.cfg" ]]; then
  echo "[run-desktop] Running first-time headless Godot class & resource import..."
  "$GODOT_EXE" --headless --path "$GODOT_DIR" --import --quit
fi

# Build final user argument list (preserving clean passthrough of -- --visual-tour=v07 etc.)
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

echo "[run-desktop] Hotkeys:"
echo "  Move: WASD / Space (Jump) / Shift (Sprint) | Tab (Mouse Lock) | E (Interact)"
echo "  Session: F1 (Clean HUD) | F2 (Quality Tier) | F5 / F9 (Quick Save / Load)"
echo "  Visuals: F6 (Style A/B/C) | F7 (Hero Vistas) | F8 (Native Screenshot)"
echo "[run-desktop] Launching: ${CMD[*]}"
exec "${CMD[@]}"
