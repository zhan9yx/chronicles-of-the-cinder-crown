# The Seed Single-Player RC Independent Release Review (R04B)

- **Ticket**: `R04B` (Independent Reviewer Seat, strictly separated from `R04A`)
- **Baseline SHA**: `1564dc39426ed35417f3d57844c17180fd47a985`
- **Review Date**: `2026-12-18`
- **Release Tag**: `v0.1.0-rc1` (`single_player_rc`)
- **Recommendation**: **`Hold`** (Recommendation-only; reviewer holds zero publish authority)
- **Tamper Check**: `tamperDetected = false` (all upstream receipt hashes verified independently against raw fixtures)

## Independent Receipt Verification Matrix

| Upstream Receipt | Ticket | Status | Declared SHA-256 Prefix | Verification Notes |
|---|---|---|---|---|
| `rust/seed_core/fixtures/native/410b.json` | 410B | Verified | `ed27d59796a6` | 3 canonical legacy save vectors (`CCSV1`, `CCSV2`, `SEED3`) |
| `rust/seed_core/fixtures/native/412b.json` | 412B | Verified (Synthetic) | `c059c0ac1c90` | `provenance=synthetic_sandbox_verification`, `hostMeasured=false` |
| `rust/seed_core/fixtures/native/413b.json` | 413B | Verified (Config) | `aa82f797a49b` | 3 desktop targets pinned (`4.7.2`, Jolt, gdext ABI), binaries pending host build |
| `rust/seed_core/fixtures/native/414b.json` | 414B | Verified | `e8ddbd9f3004` | Clean-room content integrity `ok=true` (109 packs, 5 negative guards) |
| `rust/seed_core/fixtures/native/r01a.json` | R01A | Verified (Unsigned) | `0180efcfb55a` | 3 desktop StagePlans, symbol separation, SBOM, `signingCompleted=false` |
| `rust/seed_core/fixtures/native/r01b.json` | R01B | Verified | `f291ce0f83c7` | Offline Steam degradation verified, `multiplayer_tbd_unavailable` |
| `rust/seed_core/fixtures/native/r02a.json` | R02A | Verified (Synthetic) | `49c5fd3de0c0` | `hardwareVerified=false`, `status=pending_host_rtx30_measurement` |
| `rust/seed_core/fixtures/native/r03a.json` | R03A | Verified | `399801e7eb0e` | Delta update + rollback rehearsal `ok=true`, 6 negative guards |
| `rust/seed_core/fixtures/native/r03b.json` | R03B | Verified | `e576f3afdbb6` | Compliance audit `ok=true`, 5-state separation, 4 negative guards |

## Scope & Deferred-Multiplayer Boundary

- **Deferred Seats (9, strictly disjoint from RC scope)**: `314B`, `315A`, `315B`, `316A`, `316B`, `317B`, `318B`, `319A`, `R02B`.
- Confirmed zero deferred multiplayer seats leak into `r04a.json` `verifiedArtifacts`, and `r01b.json` confirms `multiplayer.status = "multiplayer_tbd_unavailable"`.

## Blocking Gaps Required Before `ReadyForApproval`

1. **Missing physical host `cargo test` / `cargo build --release` execution**: Rust toolchain is absent in the cloud sandbox; must execute on physical target desktop hosts.
2. **Missing physical host `godot --headless` verification**: Godot 4.7.2 binary is absent in the cloud sandbox; must import and execute headless + live test scripts on target hosts.
3. **Missing physical NVIDIA RTX 30-series desktop soak (`R02A hardwareVerified=false`)**: 3 independent runs + 2-hour thermal steady-state soak with hardware GPU timestamps are pending.
4. **Missing external release-holder code signing / notarization receipts (`R01A signingCompleted=false`)**: Windows Authenticode signing and macOS Developer ID signing + notarization must be performed by the external release holder.

## Exact Host Verification Commands

```sh
# 1. Node contract & release-gate suites
node --test tests/seed-410b.test.js tests/seed-413b.test.js tests/seed-414b.test.js tests/seed-r01a.test.js tests/seed-r01b.test.js tests/seed-r02a.test.js tests/seed-r03a.test.js tests/seed-r03b.test.js tests/seed-r04a.test.js tests/seed-r04b.test.js

# 2. Rust core tests & release gdext build
cargo test --locked --manifest-path rust/Cargo.toml -p seed_core
cargo build --locked --manifest-path rust/Cargo.toml -p seed_gdext --release

# 3. Godot 4.7.2 headless import & native test suite
godot --headless --path godot --import
godot --headless --path godot --script res://tests/wp_409a.gd
godot --headless --path godot --script res://tests/wp_410a.gd
godot --headless --path godot --script res://tests/wp_411a.gd
godot --headless --path godot --script res://tests/wp_412a.gd
godot --headless --path godot --script res://tests/wp_413a.gd
godot --headless --path godot --script res://tests/wp_414a.gd

# 4. Physical NVIDIA RTX 30-series desktop soak (3 runs + 2-hour thermal soak)
godot --path godot --script res://tests/live_r02a.gd -- --run=1 --tier=High --warmup=60 --duration=180
godot --path godot --script res://tests/live_r02a.gd -- --run=2 --tier=High --warmup=60 --duration=180
godot --path godot --script res://tests/live_r02a.gd -- --run=3 --tier=High --warmup=60 --duration=180
godot --path godot --script res://tests/live_r02a.gd -- --run=soak --tier=High --duration=7200 --thermal-log

# 5. Re-run independent release receipt verification after host evidence is attached
node scripts/engineering/verify-release-receipt.mjs
```
