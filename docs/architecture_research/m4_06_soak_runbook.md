# M4-06 Final Release Soak and Native GPU Readiness Runbook

- **Ticket**: `M4-06` (Final Release Soak and Native GPU Readiness Harness)
- **Integrates With**:
  - `M4-02`: `godot/scripts/perf_capture.gd`, `godot/scripts/performance/pass_budget_model.gd`, `godot/scripts/performance/spike_attributor.gd`, `godot/scripts/performance/perf_telemetry_collector.gd`, `godot/scripts/performance/streaming_governor.gd`
  - `M4-03`: `godot/data/visual_tour_delivery.json`, `scripts/visual/verify-desktop.ps1`, `scripts/engineering/check-delivery-visuals.mjs`
  - `M3-14`: `scripts/engineering/check-game-completion.mjs`, `data/delivery/content_manifest.v1.json`
  - `R01A / R02A / R04B`: `scripts/engineering/verify-release-receipt.mjs`, `rust/seed_core/fixtures/native/r01a.json`, `rust/seed_core/fixtures/native/r02a.json`, `docs/architecture_research/seed_release_review.md`
- **Godot Runner**: `godot/tests/live_m4_06_soak.gd`
- **CLI Verifier**: `scripts/engineering/run-m4-06-release-soak.mjs`
- **Contract Suite**: `tests/m4-06-soak-harness.test.js`

## 1. Hardware Honesty and Anti-Forgery Policy

Cloud and headless CI runs cannot produce release GPU proof. `live_m4_06_soak.gd` and `run-m4-06-release-soak.mjs` enforce a strict fail-closed boundary:

1. `hardwareVerified: true` and `provenance: "host_measured"` are emitted ONLY when running on a non-headless desktop display server with `RenderingServer.get_rendering_device() != null`, `rendering_method == "forward_plus"`, a native hardware graphics API (`vulkan`, `d3d12`, or `metal`), a non-software GPU adapter, and live hardware GPU viewport timestamps (`gpu.frame_ms.count > 0`, `gpu.verified == true`).
2. Any receipt captured under `--headless`, Dummy, Mock, Null, CPU Replay, SwiftShader, llvmpipe, Softpipe, Lavapipe, or Mesa software renderers is strictly stamped `hardwareVerified: false` and `provenance: "synthetic_sandbox_verification"`.
3. Every receipt is sealed with a canonical sorted-key SHA-256 digest (`sha256`). Any field mutation, missing/zero digest, duplicate receipt replay across runs, or spoofed `hardwareVerified: true` flag triggers immediate tamper failure (`tamperDetected: true`).
4. CPU and GPU frame timings are strictly separated (`strict_cpu_gpu_separate_never_summed`). Effective pipelined frame time is `max(cpu_ms, gpu_ms)` and NEVER `cpu_ms + gpu_ms`.

## 2. Acceptance Thresholds (1080p High Target)

| Gate Dimension | Mandatory Threshold | Failure Code |
|---|---|---|
| Independent Runs | 3 distinct runs (`--run=1`, `2`, `3`), each `>= 180s`, warmup `>= 60` frames | `MISSING_INDEPENDENT_RUN`, `DURATION_BELOW_THRESHOLD` |
| Thermal Steady-State Soak | 1 continuous soak (`--run=soak`), `>= 7200s` (2 hours), drift `<= 15%`, `throttlingDetected == false` | `MISSING_LONG_SOAK_RUN`, `THERMAL_THROTTLING_DETECTED` |
| Effective Frame P95 (High) | `<= 16.67 ms` (60 FPS budget) | `FRAME_P95_OVER_BUDGET` |
| Effective Frame P99 (High) | `<= 22.00 ms` | `FRAME_P99_OVER_BUDGET` |
| CPU `_process` P95 (High) | `<= 10.00 ms` | `CPU_PROCESS_P95_OVER_BUDGET` |
| Severe Spikes (`> 50 ms`) | `0` unattributed `> 50 ms` spikes (`SeedSpikeAttributor`), `0` total `> 50 ms` on High | `UNATTRIBUTED_SPIKE_OVER_50MS`, `SEVERE_SPIKE_OVER_50MS` |
| Memory and Node Leaks | `orphan_nodes_end == 0`, `node_count_drift <= 0`, `vram_drift_mb <= 64.0`, `static_mem_drift_mb <= 32.0` | `ORPHAN_NODE_LEAK`, `NODE_LEAK_DRIFT`, `MEMORY_LEAK_DRIFT` |
| Route Coverage | All 5 capitals + wilderness post-roads + all 5 weather transitions (`noon_clear`, `overcast`, `rain`, `dusk`, `wet_night`) | `MISSING_CAPITAL_SOAK_COVERAGE`, `MISSING_POST_ROAD_COVERAGE`, `MISSING_WEATHER_TRANSITIONS` |
| Visual Parity | Teardown micro-voxel crispness (`double_temporal_aa == false`, `bloom == 0.0`, `ssao_enabled == true`) + Shadows of Doubt all-weather readability (`wetMirrorGlazeDetected == false`, `duskMaskingDetected == false`, `wetNightReadable == true`) | `VISUAL_PARITY_CRISPNESS_FAILED`, `VISUAL_PARITY_WEATHER_FAILED` |

## 3. Dry-Run Plan Generation (Any Machine)

Inspect the exact commands and thresholds before touching a GPU host:

```sh
node scripts/engineering/run-m4-06-release-soak.mjs --dry-run --profile desktop_rtx30 --tier High
node scripts/engineering/run-m4-06-release-soak.mjs --dry-run --profile apple_silicon --tier High
```

## 4. Windows Desktop GPU Host Execution (`desktop_rtx30`, RTX 30/40-Series Forward+)

Run from the repository root with Godot `>= 4.7.2` and release `seed_gdext.dll` built:

```powershell
# 1. Build Rust core and release GDExtension
cargo test --locked --manifest-path rust/Cargo.toml -p seed_core
cargo build --locked --manifest-path rust/Cargo.toml -p seed_gdext --release

# 2. Run 3 independent 180-second soak passes + 1 two-hour thermal soak (High, 1080p)
godot.exe --path godot --resolution 1920x1080 --script res://tests/live_m4_06_soak.gd -- --tier=High --run=1 --duration=180 --warmup=60 --profile=desktop_rtx30 --out-dir=artifacts/delivery/m4_06_soak/desktop_rtx30/run_1
godot.exe --path godot --resolution 1920x1080 --script res://tests/live_m4_06_soak.gd -- --tier=High --run=2 --duration=180 --warmup=60 --profile=desktop_rtx30 --out-dir=artifacts/delivery/m4_06_soak/desktop_rtx30/run_2
godot.exe --path godot --resolution 1920x1080 --script res://tests/live_m4_06_soak.gd -- --tier=High --run=3 --duration=180 --warmup=60 --profile=desktop_rtx30 --out-dir=artifacts/delivery/m4_06_soak/desktop_rtx30/run_3
godot.exe --path godot --resolution 1920x1080 --script res://tests/live_m4_06_soak.gd -- --tier=High --run=soak --duration=7200 --warmup=60 --profile=desktop_rtx30 --thermal-log --out-dir=artifacts/delivery/m4_06_soak/desktop_rtx30/soak_2h

# 3. Run M4-03 dual-track 72-shot native GPU visual verification
powershell -ExecutionPolicy Bypass -File scripts\visual\verify-desktop.ps1 -Quality High -Profile both -OutDir artifacts\delivery\m4_06_soak\desktop_rtx30\visual_receipts

# 4. Verify soak receipts strictly
node scripts/engineering/run-m4-06-release-soak.mjs --verify `
  artifacts/delivery/m4_06_soak/desktop_rtx30/run_1/m4_06_soak_receipt.json `
  artifacts/delivery/m4_06_soak/desktop_rtx30/run_2/m4_06_soak_receipt.json `
  artifacts/delivery/m4_06_soak/desktop_rtx30/run_3/m4_06_soak_receipt.json `
  artifacts/delivery/m4_06_soak/desktop_rtx30/soak_2h/m4_06_soak_receipt.json `
  --strict --json
```

## 5. macOS Apple Silicon Host Execution (`apple_silicon`, Metal Forward+)

```sh
GODOT_BIN="/Applications/Godot.app/Contents/MacOS/Godot"

# 1. Build Rust core and release GDExtension
cargo test --locked --manifest-path rust/Cargo.toml -p seed_core
cargo build --locked --manifest-path rust/Cargo.toml -p seed_gdext --release

# 2. Run 3 independent 180-second soak passes + 1 two-hour thermal soak (High, 1080p)
"$GODOT_BIN" --path godot --resolution 1920x1080 --script res://tests/live_m4_06_soak.gd -- --tier=High --run=1 --duration=180 --warmup=60 --profile=apple_silicon --out-dir=artifacts/delivery/m4_06_soak/apple_silicon/run_1
"$GODOT_BIN" --path godot --resolution 1920x1080 --script res://tests/live_m4_06_soak.gd -- --tier=High --run=2 --duration=180 --warmup=60 --profile=apple_silicon --out-dir=artifacts/delivery/m4_06_soak/apple_silicon/run_2
"$GODOT_BIN" --path godot --resolution 1920x1080 --script res://tests/live_m4_06_soak.gd -- --tier=High --run=3 --duration=180 --warmup=60 --profile=apple_silicon --out-dir=artifacts/delivery/m4_06_soak/apple_silicon/run_3
"$GODOT_BIN" --path godot --resolution 1920x1080 --script res://tests/live_m4_06_soak.gd -- --tier=High --run=soak --duration=7200 --warmup=60 --profile=apple_silicon --thermal-log --out-dir=artifacts/delivery/m4_06_soak/apple_silicon/soak_2h

# 3. Verify soak receipts strictly
node scripts/engineering/run-m4-06-release-soak.mjs --verify \
  artifacts/delivery/m4_06_soak/apple_silicon/run_1/m4_06_soak_receipt.json \
  artifacts/delivery/m4_06_soak/apple_silicon/run_2/m4_06_soak_receipt.json \
  artifacts/delivery/m4_06_soak/apple_silicon/run_3/m4_06_soak_receipt.json \
  artifacts/delivery/m4_06_soak/apple_silicon/soak_2h/m4_06_soak_receipt.json \
  --strict --json
```

## 6. Final Release Readiness Cross-Check (M4-06 + M4-03 + R01A + R04B + M3-14)

Once native GPU soak receipts, M4-03 dual-track visual tour receipts, and R01A signing/notarization receipts are attached:

```sh
node scripts/engineering/run-m4-06-release-soak.mjs --check-readiness \
  --receipts artifacts/delivery/m4_06_soak/desktop_rtx30/run_1/m4_06_soak_receipt.json,artifacts/delivery/m4_06_soak/desktop_rtx30/run_2/m4_06_soak_receipt.json,artifacts/delivery/m4_06_soak/desktop_rtx30/run_3/m4_06_soak_receipt.json,artifacts/delivery/m4_06_soak/desktop_rtx30/soak_2h/m4_06_soak_receipt.json \
  --visual-native artifacts/delivery/m4_06_soak/desktop_rtx30/visual_receipts/native_1080p/tour_receipt.json \
  --visual-scaling artifacts/delivery/m4_06_soak/desktop_rtx30/visual_receipts/default_player_scaling/tour_receipt.json \
  --strict --json
```

The readiness command has `publishAuthority: false` and emits strictly `"ReadyForApproval"` (only when every gate passes with zero tampering) or `"Hold"`.
