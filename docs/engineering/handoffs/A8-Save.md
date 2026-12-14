# Handoff: A8-Save — Multi-Character Profile Roster & Dual-Slice Portable Save Architecture

- **Work Package**: `A8-Save` (`A8-02` Dual-Slice Atomic Persistence & Travel Receipts + `A8-03` Multi-Character Profile Roster & V1–V20 Dual-Slice Migration, Track A)
- **Contract Alignment**: `contractVersion = 1` (100% aligned with `A8-Contracts` `IDENTITY_ID_PREFIXES` (`prof_`, `pass_`, `world_`, `inst_`) and additive `SaveEnvelope` fields `profileId`, `passportRef`, `worldInstanceRef`, `dualSliceVersion: 1`)
- **Backward Compatibility**: 100% preserved across all existing V1–V20 saves, `WP-02-05`, `WP-00-04`, `I1-6`, and `I2-4`
- **External Dependencies Added**: `0`
- **Status**: `PASS`

---

## 1. Deliverables Produced (Strict Exclusive Ownership)

| File | Action | Purpose |
|---|---|---|
| `src/save/ProfileRosterStore.js` | Created | Multi-character player profile & world library store (`ProfileRosterStore`, `createProfileRosterStore`). Allows 1 user (`profileId`) to own multiple independent characters (`passportId[]`) and multiple worlds (`worldId[]`, supporting both `worldMode: 'free_random'` and `worldMode: 'official_standard'` with `presetId: 'standard_01'`), switch characters cleanly (`setActiveCharacterPassport`), soft-archive characters (`archiveCharacterPassport`), bind any character to any owned world or friend's world (`bindCharacterToWorld`), accumulate account-level shared `DiscoveryCodex` entries idempotently (`recordDiscovery` / `getDiscoveryCodex`), transfer approved items safely between own characters via `heirloomStash` (`depositHeirloomItem` / `withdrawHeirloomItem` / `transferHeirloomItem`) with zero duplication & immutable `provenanceStamp.firstOwnerPassportId`, protect private `hiddenFortune` luck vectors from ever being flattened/discarded, and adopt migrated legacy dual-slice bundles (`adoptMigratedDualSlice`). Shares unified `portable::*` storage keys and pluggable backend support (Tauri IPC, IndexedDB, `localStorage`, optional memory fallback, or custom `storageAdapter`). |
| `src/save/PortableSaveMigration.js` | Created | Lossless V1–V20 → Dual-Slice splitter (`splitLegacyEnvelopeToDualSlice`) and transitional V20 envelope composer (`composeLegacyCompatibleEnvelope`). Preserves 4/4 V19 fidelity markers, `0`/`false`/`[]`/`null`/`''` edge values, `companions`, `wardrobe`, `inventory`, `quests`, `economy`, `party`, `clock`, `rngState`, and ALL unrecognized `extensions.*` namespaces (preventing P0-1 blank overwrites). Deterministically derives idempotent `profileId` (`prof_*`), `passportId` (`pass_*`), `worldId` (`world_*`), item `instanceId`s (`inst_*`), and `hiddenFortune` without mutating already-assigned IDs on re-migration; preserves legacy `generatorVersion` and never grants retroactive `'season'` certification. Composed envelopes populate `profileId`, `passportRef`, `worldInstanceRef`, `dualSliceVersion: 1`, and `extensions.portabilityV1`, passing `validateSaveEnvelope` + FNV-1a/CRC32 integrity checks. |
| `src/save/SaveSlotManager.js` | Updated (Additive) | Preserved 100% of existing `WP-02-05` APIs and slot isolation (`portable::*` records are ignored by legacy `parseCampaignStorageKey` / `listSummaries` / `listCampaignIds`). Added unified portable storage primitives (`readPortableRecord`, `writePortableRecord`, `deletePortableRecord`, `listPortableRecords`), atomic dual-slice transactions (`saveDualSliceTransaction` / `loadDualSliceTransaction`) with pre-write `.bak` pair snapshots, per-slice write-then-readback verification, sequential rollback to the last consistent pair on slice 1/2/manifest failure, and automatic `.bak` pair recovery on external primary corruption; plus cross-world travel receipts (`recordTravelDeparture`, `commitTravelReturn`, `getTravelReceipt`, `listTravelReceipts`) with durable pre-travel backups, exact home return coordinates, strict `receiptId` idempotency (zero grant/claimBox duplication on reconnect/retry), private `hiddenFortune` preservation, and zero writes to untouched `homeWorldId` `WorldInstance`. |
| `src/save/SaveMigrationRegistry.js` | Updated (Additive) | Preserved 100% of existing V1–V20 migrators and APIs. Attached `defaultSaveMigrationRegistry` to `PortableSaveMigration`, added `registerDualSliceHook`, `unregisterDualSliceHook`, `hasDualSliceHook`, `listDualSliceHooks`, `migrateToDualSlice`, and standalone `migrateSaveToDualSlice`. |
| `src/save/index.js` | Updated (Additive) | Added barrel re-exports for `ProfileRosterStore`, `PortableSaveMigration`, dual-slice migration hooks, and portable storage key builders. |
| `tests/wp/A8-03/portable-passport-save.test.js` | Created | 5 comprehensive test suites verifying multi-character/multi-world roster + shared `DiscoveryCodex` + heirloom transfer guards, V1–V20 lossless dual-slice split/compose + 4/4 markers + `0`/`false`/`[]`/`null` + unrecognized extensions + idempotency + future-schema read-only guard, atomic dual-slice crash/rollback (real IDB mid-flight abort, `localStorage` `QuotaExceededError`, manifest failure, external primary corruption `.bak` pair recovery), cross-world travel departure & strictly idempotent return leaving `homeWorldInstance` byte-identical, and Tauri IPC / memory / no-storage backend handling. |
| `docs/engineering/handoffs/A8-Save.md` | Created | This handoff document. |

---

## 2. Integrator (`I8`) & Track B (`B6`) Wiring Notes

1. **Unified Storage Layer**: Instantiate one `SaveSlotManager` and inject it via `createProfileRosterStore({ saveSlotManager })` so `ProfileRosterStore`, `saveDualSliceTransaction`, `recordTravelDeparture`, and `commitTravelReturn` operate over the exact same `portable::*` storage records with zero duplicate state.
2. **Legacy Save Auto-Upgrade**: When loading a pre-Wave-8 V1–V20 campaign slot, run `migrateSaveToDualSlice(rawPayload)` (or `splitLegacyEnvelopeToDualSlice(envelope)`), then `roster.adoptMigratedDualSlice(splitBundle)` while keeping the original legacy slot intact as an immutable backup. Legacy runtime readers can continue receiving a valid V20 `SaveEnvelope` via `composeLegacyCompatibleEnvelope(passport, worldInstance)`.
3. **Cross-World Travel Lifecycle**: Call `saveSlotManager.recordTravelDeparture({ passportId, homeWorldId, targetRoomId, targetWorldDescriptor })` before connecting to a friend's room, and `saveSlotManager.commitTravelReturn({ receiptId, passportId, updatedPassport, earnedGrants, claimBoxAdditions })` on room exit or reconnect reconciliation. Replaying the same `receiptId` is strictly idempotent and never writes to `homeWorldId`.
4. **Private `hiddenFortune` Boundary**: `passport.hiddenFortune` is automatically preserved across `updateCharacterPassport`, `saveDualSliceTransaction`, `splitLegacyEnvelopeToDualSlice` ↔ `composeLegacyCompatibleEnvelope`, and `commitTravelReturn`, and must never be serialized into public `PassportJoinManifest` network handshakes.

---

## 3. Verification Results

| Command | Result |
|---|---|
| `node --test tests/wp/A8-03/*.test.js tests/wp/WP-02-05/*.test.js tests/wp/WP-00-04/*.test.js` | **PASS** (`30/30` passed: `A8-03` `5/5`, `WP-02-05` `9/9`, `WP-00-04` `16/16`, `0` failed) |
| `node --test tests/wp/I1/track-a-integration.test.js tests/wp/I2/tier0-core-loop.test.js` | **PASS** (`13/13` passed, including `I1-6` and `I2-4`, `0` failed) |
| `npm run build` | **PASS** (`vite build` succeeded cleanly in `9.36s`, 273 modules transformed) |
