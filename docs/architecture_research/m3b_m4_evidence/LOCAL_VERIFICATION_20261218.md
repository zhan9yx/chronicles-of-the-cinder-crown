# Session 0 Wave-4 (M3B + M4) Local Verification - 2026-12-18

- ZIP: `session0-godot-m3b-m4-48wp.zip` (250 entries, `testzip()` clean, 0 path traversal, 213/213 manifest SHA-256 matches)
- Delivered manifest status: `partial_snapshot_requested_by_user` (user interrupted Session 0 around W408)
- Local base: `origin/main@a105305a` (Session 0 base was `befe693d`)
- Host: Apple M5 Pro, Metal 4.0 Forward+, Godot 4.7.2.stable, rustc/cargo 1.95.0

## Ticket coverage (48 assigned)

| State | Count | Tickets |
| --- | --- | --- |
| Delivered and verified | 36 | 307A-314A, 317A, 318A, 319B, 320A, 320B, 401A-408B |
| Not delivered (no files at all) | 12 | 409A, 409B, 410A, 410B, 411A, 411B, 412A, 412B, 413A, 413B, 414A, 414B |

W408 cutoff: both 408A and 408B are complete (all write paths and test paths present, tests pass locally).
Nothing from W409-W414 exists in the ZIP: no write paths, no tests, no fixtures.

## Integration choices

- `docs/architecture_research/pack_three_allowlist.json`: NOT applied (left at `a105305a`, 105 rows / 102 math-only).
  The ZIP version only appended a 405B `admissionMetadata` block; nothing reads it.
- `src/dev/assetViewerApp.js`: three-way merged (`befe693d` base, `a105305a` ours, ZIP theirs) with 0 conflicts.
  Option B `eye_cornea` handling, `StaleDeployRecovery` and the pack banner clearing are all kept, and the 405A opt-in neutral source path is added.
- 52 Godot `.uid` sidecars generated with `godot --headless --path godot --import`.

## Repairs applied (Session 0 never ran cargo or Godot in its cloud VM)

Rust `seed_core` compile fixes:
- `combat_rules.rs`: `roll_d20` called a nonexistent `SeedRng::next_u32`; now uses the unbiased `range_i32(1, 20)`.
- `raid_planner.rs`: the `TacticalOrders` literal used the `SquadDirective` field name `protect_unit_id`; renamed it to `protect_ally_id`.
- `world_space.rs`: `NonFiniteCoordinate { axis: &'static str }` broke `Deserialize` in `origin_shift.rs`; changed it to `String`.

Rust behaviour fixes (tests failed):
- `region_transfer.rs`: `dispatch_to_inbox` rejected a second in-flight envelope because it checked against the committed watermark only.
  Dispatch order now also accounts for envelopes already in transit; commit order is still enforced in `commit_inbox` (317A).
- `sim_log.rs`: `entries_for_audience` used strict equality, so a viewer lost `Public` entries; it now projects Public plus the exact audience.
  `verify_replay` now compares against the authoritative log before checking the replayed chain, so a truncated replay reports `MissingEvent` (317A).

Rust test fixes:
- `wp_307a.rs`, `wp_311a.rs`: `REGISTERED_CORE_MODULES` holds `(module, ticket)` tuples.
- `wp_313a.rs`: `outfit` is declared explicitly in `lib.rs` (M1), so build.rs never auto-registers it; the assertion now states that.
- `wp_406b.rs`: pattern match on the `String` axis.
- `wp_308b.rs`: the obstacle was placed on the wrong flank. In the right-handed Y-up Godot frame, a squad facing +Z has its left flank on +X.

Godot:
- `journal.gd`: `_ready()` overwrote injected `dialogue_view` / `life_panels` with null; now it only resolves scene children when nothing was injected (313B: 8 failed asserts, now 53/53).
- `wp_312b.gd`, `live_312b.gd`: freed the animator nodes (70 / 28 ObjectDB leaks plus a leaked shader RID, now 0).

JS fixtures (stale relative to `a105305a`, which dropped `phase2Wire.js` from the allowlist):
- Re-baked `401a.json`, `401b.json`, `405b.json` with the delivered exporters.
- `seed-401b.test.js`, `seed-405b.test.js` now read their counts from the live allowlist instead of hardcoding 103 / 106 / 37.

## Local results

- `cargo test` (rust/seed_core): 56 suites, 344 passed, 0 failed, 0 warnings
- `cargo build` and `cargo build --release` (rust/seed_gdext): OK, 0 warnings
- Godot headless: 34/34 PASS (14 new, `wp_eye_action_outfit_check`, 19 legacy), 0 leaks
- Godot live Metal: 29/29 PASS (10 new, 19 legacy), 0 leaks / 0 RID leaks
- JS delivered `tests/seed-3xx/4xx`: 25 files, 104/104 PASS
- JS `showcase-all-packs-load` + `turn24-showcase-extensions`: 16 pass, 1 skip (dist-pages not built), 0 fail
- `npm run eng:contracts`: 26/26 PASS; `check-copy-and-ip --strict`: 0 errors, 0 warnings in delivered files
- Gates: `check-seed-coverage` 320B ok, `check-neutral-packs` ok, `check-neutral-admission` ok (143 = 38 + 105), `check-astra-standards --strict` PASS, `check-ownership` PASS
- Pre-existing failures on clean `a105305a` (unchanged): 10 tests in `architecture-detail`, `asset-nextgen-runtime`, `turn16-motion`, `voxel-v3`

## Open items for the next Session 0 prompt

1. Implement W409-W414 (12 WPs): 409A, 409B, 410A, 410B, 411A, 411B, 412A, 412B, 413A, 413B, 414A, 414B.
2. The independent 2-seat cross-review and offline visual contact-sheet review were skipped for all 36 delivered WPs.
3. When the Coordinator shrinks `pack_three_allowlist.json`, re-bake 401a/401b/405b via `node scripts/export/catalog-inventory.mjs`, `node scripts/engineering/check-neutral-packs.mjs --write-fixture`, `node scripts/export/emit-migration-ledger.mjs`.
4. The per-ticket `evidence/*/summary.json` hashes describe the cloud snapshot; the files repaired above no longer match them.
