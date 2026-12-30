#!/usr/bin/env bash
set -euo pipefail

# Chronicles of the Cinder Crown - macOS Apple Silicon (Metal 4) 60 FPS Playable Launcher
#
# Targets Apple Silicon Macs (M-series / M5 Pro Retina displays) at smooth 60 FPS:
# - Enforces native Godot 4.7 Metal rendering driver (--rendering-driver metal)
# - Activates macOS Apple Silicon TBDR 60 FPS profile + dynamic Retina 3D scaling
#   (MetalFX Spatial -> ~1080p-equivalent internal 3D while keeping 2D UI native Retina)
# - Guarantees optimized release libseed_gdext.dylib (never runs opt-level=0 debug Rust)
#
# Usage:
#   ./scripts/run-mac-playable.sh [--quality Low|Medium|High|Ultra] [--menu]
#                                 [--perf-overlay] [--benchmark[=FRAMES]]
#                                 [--benchmark-out=PATH] [--benchmark-quit]
#                                 [--native-retina] [--build-rust]
#                                 [--preflight-only] [-- <extra Godot user args>]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
GODOT_DIR="$REPO_ROOT/godot"
RUST_DIR="$REPO_ROOT/rust"
RELEASE_LIB="$RUST_DIR/target/release/libseed_gdext.dylib"
DEBUG_LIB="$RUST_DIR/target/debug/libseed_gdext.dylib"

QUALITY_TIER="High"
QUICK_PLAY=1
PERF_OVERLAY=0
BENCHMARK=0
BENCHMARK_FRAMES=""
BENCHMARK_OUT=""
BENCHMARK_QUIT=0
NATIVE_RETINA=0
BUILD_RUST=0
PREFLIGHT_ONLY=0
EXTRA_USER_ARGS=()
PARSING_USER_ARGS=0

print_usage() {
  cat <<'EOF'
Usage: ./scripts/run-mac-playable.sh [options] [-- <godot user args>]

Options:
  --quality Low|Medium|High|Ultra
                        Visual quality tier (default: High Apple Silicon 60 FPS preset)
  --menu                Start at LaunchMenu instead of jumping straight into gameplay
  --perf-overlay        Enable opt-in live CPU/GPU P95 performance overlay
  --benchmark           Run live 120-frame performance benchmark session
  --benchmark=FRAMES    Run live performance benchmark for FRAMES measured frames
  --benchmark-out=PATH  Write JSON performance receipt to PATH
  --benchmark-quit      Exit automatically after benchmark completes
  --native-retina       Disable Retina 3D viewport scaling (1.0x native 3D comparison)
  --build-rust          Rebuild rust/seed_gdext with --release and sync debug entry
  --preflight-only      Verify Metal, Godot 4.7+, and release Rust dylib without GUI
  -h, --help            Show this help message

Examples:
  ./scripts/run-mac-playable.sh
  ./scripts/run-mac-playable.sh --perf-overlay
  ./scripts/run-mac-playable.sh --quality High --benchmark=180 --perf-overlay
  ./scripts/run-mac-playable.sh --preflight-only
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
    --quality)
      if [[ $# -lt 2 ]]; then
        echo "[run-mac-playable] ERROR: --quality requires Low|Medium|High|Ultra" >&2
        exit 1
      fi
      QUALITY_TIER="$2"
      shift 2
      ;;
    --quality=*)
      QUALITY_TIER="${1#*=}"
      shift
      ;;
    --menu)
      QUICK_PLAY=0
      shift
      ;;
    --quick-play)
      QUICK_PLAY=1
      shift
      ;;
    --perf-overlay)
      PERF_OVERLAY=1
      shift
      ;;
    --benchmark)
      BENCHMARK=1
      shift
      ;;
    --benchmark=*)
      BENCHMARK=1
      BENCHMARK_FRAMES="${1#*=}"
      shift
      ;;
    --benchmark-out)
      if [[ $# -lt 2 ]]; then
        echo "[run-mac-playable] ERROR: --benchmark-out requires a file path" >&2
        exit 1
      fi
      BENCHMARK_OUT="$2"
      shift 2
      ;;
    --benchmark-out=*)
      BENCHMARK_OUT="${1#*=}"
      shift
      ;;
    --benchmark-quit)
      BENCHMARK_QUIT=1
      shift
      ;;
    --native-retina)
      NATIVE_RETINA=1
      shift
      ;;
    --build-rust)
      BUILD_RUST=1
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
      echo "[run-mac-playable] ERROR: Unknown option '$1' (pass extra Godot args after --)" >&2
      exit 1
      ;;
  esac
done

# ---------------------------------------------------------------------------
# 1. Verify macOS Host & Hardware Summary (fast sysctl, zero shell lag)
# ---------------------------------------------------------------------------
UNAME_S="$(uname -s 2>/dev/null || echo Unknown)"
UNAME_M="$(uname -m 2>/dev/null || echo unknown)"
if [[ "$UNAME_S" != "Darwin" ]]; then
  echo "[run-mac-playable] ERROR: This launcher is for macOS Apple Silicon (detected: $UNAME_S). Use ./scripts/run-desktop.sh instead." >&2
  exit 1
fi

CPU_BRAND="$(sysctl -n machdep.cpu.brand_string 2>/dev/null || echo "Apple Silicon")"
CPU_CORES="$(sysctl -n hw.ncpu 2>/dev/null || echo "?")"
MEM_BYTES="$(sysctl -n hw.memsize 2>/dev/null || echo "0")"
MEM_GB=$(( MEM_BYTES / 1073741824 ))
echo "[run-mac-playable] Host: macOS ($UNAME_M) | CPU: $CPU_BRAND ($CPU_CORES cores) | Unified RAM: ${MEM_GB} GB"

# ---------------------------------------------------------------------------
# 2. Verify Godot project.godot uses native Metal driver
# ---------------------------------------------------------------------------
if ! grep -q '^rendering_device/driver\.macos="metal"' "$GODOT_DIR/project.godot" 2>/dev/null; then
  echo "[run-mac-playable] ERROR: godot/project.godot does not configure rendering_device/driver.macos=\"metal\"." >&2
  exit 1
fi
echo "[run-mac-playable] Renderer: Godot Forward+ Native Metal (rendering_device/driver.macos=\"metal\")"

# ---------------------------------------------------------------------------
# 3. Locate Godot >= 4.7 Binary on macOS (Respecting GODOT_BIN)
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

find_macos_godot_bin() {
  local cand ver
  if [[ -n "${GODOT_BIN:-}" ]]; then
    if [[ -x "${GODOT_BIN}" ]]; then
      echo "$GODOT_BIN"
      return 0
    fi
    echo "[run-mac-playable] ERROR: GODOT_BIN='$GODOT_BIN' is not executable." >&2
    return 1
  fi

  local candidates=(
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
  for name in godot4 godot; do
    if command -v "$name" >/dev/null 2>&1; then
      candidates+=("$(command -v "$name")")
    fi
  done

  for cand in "${candidates[@]}"; do
    [[ -n "$cand" && -x "$cand" ]] || continue
    ver="$(godot_version_string "$cand")"
    if godot_version_meets_min "$ver"; then
      echo "$cand"
      return 0
    fi
  done
  return 1
}

GODOT_EXE="$(find_macos_godot_bin || true)"
if [[ -z "$GODOT_EXE" ]]; then
  echo "[run-mac-playable] ERROR: Godot >= 4.7 binary not found in /Applications, Homebrew, or PATH." >&2
  echo "[run-mac-playable] Install Godot 4.7.2+ or set GODOT_BIN=/Applications/Godot.app/Contents/MacOS/Godot." >&2
  exit 1
fi
GODOT_VER="$(godot_version_string "$GODOT_EXE")"
if ! godot_version_meets_min "$GODOT_VER"; then
  echo "[run-mac-playable] ERROR: Found Godot '$GODOT_VER' at '$GODOT_EXE', but >= 4.7 is required." >&2
  exit 1
fi
echo "[run-mac-playable] Godot: $GODOT_VER ($GODOT_EXE)"

# ---------------------------------------------------------------------------
# 4. Enforce Optimized Release Rust GDExtension (NEVER opt-level=0 debug!)
# ---------------------------------------------------------------------------
is_rust_stale() {
  local target_lib="$1"
  [[ -f "$target_lib" ]] || return 0
  if [[ -n "$(find "$RUST_DIR/seed_core/src" "$RUST_DIR/seed_gdext/src" "$RUST_DIR/Cargo.toml" "$RUST_DIR/seed_core/Cargo.toml" "$RUST_DIR/seed_gdext/Cargo.toml" -type f -newer "$target_lib" 2>/dev/null | head -n 1)" ]]; then
    return 0
  fi
  return 1
}

if [[ "$BUILD_RUST" -eq 1 || ! -f "$RELEASE_LIB" ]]; then
  if ! command -v cargo >/dev/null 2>&1; then
    echo "[run-mac-playable] ERROR: Optimized release library missing at $RELEASE_LIB and 'cargo' is not in PATH." >&2
    echo "[run-mac-playable] Build release Rust first: cargo build --release --manifest-path rust/Cargo.toml -p seed_gdext" >&2
    exit 1
  fi
  echo "[run-mac-playable] Building optimized release Rust GDExtension (cargo build --release -p seed_gdext)..."
  cargo build --release --manifest-path "$RUST_DIR/Cargo.toml" -p seed_gdext
fi

if [[ ! -f "$RELEASE_LIB" ]]; then
  echo "[run-mac-playable] ERROR: Optimized release dylib still missing at $RELEASE_LIB." >&2
  exit 1
fi

if command -v file >/dev/null 2>&1; then
  LIB_INFO="$(file "$RELEASE_LIB" 2>/dev/null || true)"
  if [[ "$UNAME_M" == "arm64" ]] && ! echo "$LIB_INFO" | grep -qi "arm64"; then
    echo "[run-mac-playable] WARNING: $RELEASE_LIB does not look like arm64 Mach-O ($LIB_INFO)." >&2
  fi
fi

# Godot CLI loads macos.debug from godot/seed_gdext.gdextension.
# Always mirror the optimized release dylib into target/debug so opt-level=0 debug Rust is NEVER loaded.
mkdir -p "$RUST_DIR/target/debug"
if [[ ! -f "$DEBUG_LIB" ]] || ! cmp -s "$RELEASE_LIB" "$DEBUG_LIB"; then
  cp -f "$RELEASE_LIB" "$DEBUG_LIB"
  echo "[run-mac-playable] Rust GDExtension: synced optimized release dylib -> rust/target/debug/libseed_gdext.dylib"
else
  echo "[run-mac-playable] Rust GDExtension: verified optimized release dylib (release == debug mirror)"
fi

if is_rust_stale "$RELEASE_LIB"; then
  echo "[run-mac-playable] Note: Rust sources are newer than release dylib (pass --build-rust to rebuild)."
fi

# ---------------------------------------------------------------------------
# 5. Pre-Flight Exit or Warm Headless Class Cache
# ---------------------------------------------------------------------------
if [[ "$PREFLIGHT_ONLY" -eq 1 ]]; then
  echo "[run-mac-playable] Pre-flight verified (--preflight-only). Ready for 60 FPS Metal play."
  exit 0
fi

if [[ ! -f "$GODOT_DIR/.godot/global_script_class_cache.cfg" ]]; then
  echo "[run-mac-playable] Warming Godot class and resource cache (headless --import --quit)..."
  "$GODOT_EXE" --headless --path "$GODOT_DIR" --import --quit
fi

# ---------------------------------------------------------------------------
# 6. Assemble macOS Apple Silicon 60 FPS Launch Command
# ---------------------------------------------------------------------------
USER_ARGS=(
  "--platform-profile" "macos_apple_silicon"
  "--quality" "$QUALITY_TIER"
)
if [[ "$QUICK_PLAY" -eq 1 ]]; then
  USER_ARGS+=("--quick-play")
fi
if [[ "$PERF_OVERLAY" -eq 1 ]]; then
  USER_ARGS+=("--perf-overlay")
fi
if [[ "$NATIVE_RETINA" -eq 1 ]]; then
  USER_ARGS+=("--native-retina")
fi
if [[ "$BENCHMARK" -eq 1 ]]; then
  if [[ -n "$BENCHMARK_FRAMES" ]]; then
    USER_ARGS+=("--benchmark=$BENCHMARK_FRAMES")
  else
    USER_ARGS+=("--benchmark")
  fi
  if [[ -n "$BENCHMARK_OUT" ]]; then
    USER_ARGS+=("--benchmark-out=$BENCHMARK_OUT")
  fi
  if [[ "$BENCHMARK_QUIT" -eq 1 ]]; then
    USER_ARGS+=("--benchmark-quit")
  fi
fi
if [[ ${#EXTRA_USER_ARGS[@]} -gt 0 ]]; then
  USER_ARGS+=("${EXTRA_USER_ARGS[@]}")
fi

CMD=("$GODOT_EXE" --path "$GODOT_DIR" --rendering-driver metal -- "${USER_ARGS[@]}")
echo "[run-mac-playable] Preset: macos_apple_silicon | Quality: $QUALITY_TIER | Retina 3D Scaling: MetalFX Spatial (2D UI native Retina)"
echo "[run-mac-playable] Hotkeys: WASD/Space/Shift | Tab (Mouse Lock) | E (Interact) | F2 (Quality Tier) | F12 (Dev Controls)"
echo "[run-mac-playable] Launching: ${CMD[*]}"
exec "${CMD[@]}"
