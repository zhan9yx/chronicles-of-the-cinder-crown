# The Seed Single-Player Release Runbook (R04A)

- **Baseline SHA**: `1564dc39426ed35417f3d57844c17180fd47a985`
- **Release Tag**: `v0.1.0-rc1`
- **Engine Lock**: Godot `4.7.2` (`4.7.2-stable`), Jolt Physics, `godot-rust` (`gdext` `0.5`, entry symbol `gdext_rust_init`)
- **Target Platforms**: `windows-x86_64`, `linux-x86_64`, `macos-arm64`

## 1. Scope and Single-Player / Multiplayer-TBD Boundaries

This release candidate (`v0.1.0-rc1`) is strictly **Single-Player**:

- **Deferred Multiplayer (9 Seats)**: Multiplayer networking, room negotiation, and Steam invites remain disabled (`status: "multiplayer_tbd_unavailable"`).
- **Steam Offline Degradation (`R01B`)**: When the real authorized GodotSteam/Steamworks runtime library is absent, all Steam capabilities (`launch`, `overlay`, `achievements`, `cloud_saves`) degrade cleanly to `{ available: false, blocked: true, reason: "steam_library_absent" }` with `offline_degradation: true`. SDK auth tickets stay strictly in ephemeral memory (`memory_only_ephemeral`) and are never written to disk or logs.
- **No Unreviewed Publishing**: Neither `R04A` nor any automation script may push to Steam, GitHub Pages, or Git. Independent blind receipt verification (`R04B`) and external release-holder sign-off are mandatory before publication.

## 2. Minimum Hardware Baseline and Quality Tiers

- **Desktop Baseline**: NVIDIA GeForce RTX 3060 (12 GB VRAM) or equivalent, 6-core / 12-thread CPU, 16 GB RAM, NVMe SSD with at least 12 GB free headroom for dual-branch delta updates.
- **Quality Tiers (`413A`)**:
  - `Low`: 60 FPS target, 0.75 resolution scale, 45 m shadow distance
  - `Med`: 60 FPS target, 0.85 resolution scale, 75 m shadow distance
  - `High`: 60 FPS target, 1.00 resolution scale, 120 m shadow distance
  - `Ultra`: 60 FPS target, 1.00 resolution scale, 180 m shadow distance

## 3. Host Build and Headless Verification Commands

Run on each physical target host (`windows-x86_64`, `linux-x86_64`, `macos-arm64`) using the locked dependency manifests:

```sh
# 1. Node contract, packaging, capability, rollback, and RC index tests
node --test tests/seed-413b.test.js tests/seed-414b.test.js tests/seed-r01b.test.js tests/seed-r03a.test.js tests/seed-r04a.test.js

# 2. Rust core tests and release gdext build
cargo test --locked --manifest-path rust/Cargo.toml -p seed_core
cargo build --locked --manifest-path rust/Cargo.toml -p seed_gdext --release

# 3. Godot 4.7.2 headless import and native verification scripts
godot --headless --path godot --import
godot --headless --path godot --script res://tests/wp_413b.gd
godot --headless --path godot --script res://tests/wp_r01b.gd
godot --headless --path godot --script res://tests/live_r01b.gd
```

## 4. RTX 30-Series Soak and Performance Verification (`R02A` / `412B`)

Synthetic sandbox runs cannot substitute for physical GPU measurements (`hardwareVerified` must remain `false` until real host runs complete):

```sh
# Execute 3 independent runs plus a long thermal soak on RTX 30-series hardware
godot --path godot --script res://tests/release_benchmark.gd
node scripts/engineering/run-desktop-soak.mjs
```

Verify CPU, GPU timestamps (never inferred from `1 / FPS`), I/O, shader first-compile, streaming, and worst-frame stability before marking `hardwareVerified: true`.

## 5. External Release-Holder Signing and Notarization (`R01A`)

Private keys, test App IDs (`480`), `steam_appid.txt`, and developer host paths must never enter the repository or distribution bundles.

1. Stage platform binaries and verify debug symbols (`.pdb` / `.debug` / `.dSYM`) are stripped into `symbols/<platform>/`.
2. **Windows (`windows-x86_64`)**: Release holder signs `the_seed.exe` and `seed_gdext.dll` via Authenticode and records pre/post-sign SHA-256 digests.
3. **macOS (`macos-arm64`)**: Release holder runs `codesign --options runtime` and Apple notarization (`notarytool`), staples the ticket, and records pre/post-sign SHA-256 digests.
4. **Linux (`linux-x86_64`)**: Release holder generates detached release manifest signatures for the staged archive.

## 6. Backup, Restore, and Delta Rollback Procedure (`411B` / `412A` / `R03A`)

1. **Pre-Update Backup**: Snapshot the user save directory and current `release_manifest.json` before applying any patch.
2. **Verify Before Unpack (`R03A`)**: Run `stage_update(oldRoot, newRoot)` which verifies the cryptographic signature and chunk SHA-256 digests and checks disk space headroom strictly before unpacking any bytes.
3. **Joint Validation and Switch**: Run `validate(staged)` to verify old/new content manifests, monotonic patch version transition (no version skips or downgrades), and save-schema compatibility, then call `switch_root(staged)` while preserving `oldRoot` non-destructively.
4. **Rollback and Future-Save Guard**: On boot interruption or validation failure, invoke `rollback(staged)` to restore the active pointer to the verified `oldRoot` while preserving both branches. After rollback, any save written by a newer release schema is explicitly rejected (`future_save_rejected_after_rollback`) to prevent save corruption.
5. **Rehearsal Command**:

```sh
node scripts/engineering/rehearse-seed-update.mjs
```

## 7. Support Log Locations and Independent Sign-Off (`R04B`)

- **Windows**: `%APPDATA%\TheSeed\logs\seed_runtime.log`
- **Linux**: `~/.local/share/the_seed/logs/seed_runtime.log`
- **macOS**: `~/Library/Application Support/TheSeed/logs/seed_runtime.log`

Crash and runtime logs are de-identified and never persist Steam SDK tickets or credentials. After assembling `rust/seed_core/fixtures/native/r04a.json`, hand off the candidate index and raw upstream receipts to `R04B` (`verify-release-receipt.mjs`) for independent `Hold / ReadyForApproval` review.
