# Handoff: A8-Contracts — Wave 8 Pre-B6 Shared Contracts (A-P01 to A-P08)

- **Work Package**: `A8-Contracts` (Wave 8 Track A Pre-B6 Additive Contracts `A-P01` through `A-P08`)
- **Contract Version**: `1` (Additive extension within `compatibleRange: [1, 1]`; zero breaking changes)
- **Locked Files**: `26/26` verified via SHA-256 (`18` legacy `.d.ts` + `7` Wave 8 `.d.ts` + `validators.js`)
- **Date**: `2026-12-14`

---

## 1. Deliverables Summary

### 1.1 New Wave 8 Contract Files (`src/contracts/`)
| File | Scope | Key Exported Contracts |
|---|---|---|
| `src/contracts/Passport.d.ts` | `A-P01`, `A-P02` | Decoupled identity aliases (`ProfileId`, `PassportId`, `WorldId`, `CampaignId`, `RoomId`, `PeerId`, `ActorId`, `ItemInstanceId`, `EncounterId`, `PlotId`, `BlueprintId`), multi-character `PlayerProfileManifest` (`passportIds`, `worldIds`, shared `DiscoveryCodexSummary`, optional `heirloomStash`), `CharacterPassport` (`PortableItem`, instance-keyed `equippedBySlot`, `crystalSlots`, `professionProgress`, `wardrobe`, `companions`, `mounts`, `packedBlueprints`, `claimBox`, strictly `@internal` `HiddenFortuneVector`). |
| `src/contracts/WorldInstance.d.ts` | `A-P02`, `A-P03`, `A-P05` | `WorldMode` (`'free_random' \| 'official_standard'`), `WorldDescriptor`, `WorldMembership`, `SettlementDelta`, `PoliticsAndWarState`, `DeepwellProgress`, `WorldEconomySnapshot`, `WorldEcologySnapshot`, `WorldInstance`. |
| `src/contracts/HubTopology.d.ts` | `A-P03` | Grand Luxurious Fixed Core Hub topology: `CanonicalFixedHubId` (four capitals + Greysail Cove Freeport), `HubTier` (`'grand_freeport' \| 'grand_capital_plaza'`), `HubCraftsmanshipBudget` (anti-placeholder scale/district/landmark/socket floors), `HubDistrictSpec`, `HubAnchor`, `ServiceSocket`, `ArrivalSocket`, `ConnectionPort`, `ExhibitDisplaySocket`, `HubPolygon2D`. |
| `src/contracts/RegionDelta.d.ts` | `A-P04` | Partitioned deterministic replication replacing full-domain sync frames: `RegionKey`, `RegionOperation`, `RegionDeltaPatch`, `RegionRevisionIndex`, `RegionSubscription`, `RegionCheckpoint`, `DeltaSyncFrame` (`omitsFullDomainBundle: true`), `ReconnectCatchupEnvelope`. |
| `src/contracts/Travel.d.ts` | `A-P05` | Cross-world friend-room travel: `EconomyTrustCircle` (`'single_or_friends' \| 'verified_season'`), `PassportAdmissionPolicy`, `PassportJoinManifest`, `WorldJoinHandshake`, `WorldJoinDecision`, `TravelDepartureReceipt`, `TravelReceipt`, `TravelReturnReceipt`. |
| `src/contracts/Rewards.d.ts` | `A-P06` | 3-axis `RewardClassification` (`encounterTier: 0\|1\|2\|3\|4`, `itemQuality`, `provenanceClass`), data-driven tunable `RarityTuningProfile` (`RarityTierBudgetSpec` + `RarityTuningOverride`), strictly `@internal` `HiddenFortuneVector` + `FortuneOmenBand`, 7-category `RewardCategory` (`'weapon' \| 'armor_relic' \| 'skill_art' \| 'rare_affix' \| 'title' \| 'signature_appearance' \| 'life_masterwork'`), `RewardGrantScope` (`'per_player' \| 'world_unique' \| 'shared_witness'`), `RewardDefinition`, `MechanicAffix`, `RareSkillDefinition`, `ProvenanceStamp`, `ClaimBoxEntry`, `RewardGrantReceipt`, `WorldRarityState`. |
| `src/contracts/Plot.d.ts` | `A-P07` | Plot-local coordinates (`coordinateSpace: 'plot_local'`, `gridSizeM: 0.5`): `PlotLocalTransform`, `PlotLocalPlacement`, `PlotLayoutDocument`, `TerritoryPermission`, `PlotCellLease`, `PlotEditCommand`, `PlotInstance`, `EstateVisitSession`, `PortableBlueprint` (`excludesLiveAssets: true`). |

### 1.2 Backward-Compatible Additive Extensions to Existing Contracts
- `src/contracts/AssetPackContract.d.ts`: Added `AssetDiscoveryMeta`, `HubPlazaAssetMeta`, `AssetIndexEntry`, and optional `discoveryMeta?` / `hubPlazaMeta?` on `AssetEntryDescriptor`. Zero changes to existing required fields or 26 `PolymorphicBaseClassName` entries.
- `src/contracts/Save.d.ts`: Added `SaveSliceRef`, `SavePortabilityV1Extension`, and optional `profileId?`, `passportRef?`, `worldInstanceRef?`, `dualSliceVersion?` on `SaveEnvelope`.
- `src/contracts/Multiplayer.d.ts`: Added `MultiplayerProtocolCapabilities` and optional `worldDescriptor?`, `passportId?`, `protocolCapabilities?` fields across `PeerIdentity`, `PeerActorSnapshot`, `PeerSyncFrame`, `NetworkMetrics`, and `MultiplayerSession`.

### 1.3 Runtime Validators & Contract Lock
- `src/contracts/validators.js`: Preserved 100% of existing exports and added:
  - `validateIdentityId` (+ `IDENTITY_ID_PREFIXES`)
  - `validatePlayerProfileManifest`
  - `validateCharacterPassport`
  - `validateWorldDescriptor`
  - `validateRarityTuningProfile`
  - `validateProvenanceStamp`
  - `validateAssetDiscoveryMeta` (enforcing Track C vs Track A/B authority boundary)
  - `validatePlotLocalDocument` (enforcing `plot_local` coordinates and blocking live assets in blueprints)
  - `validateHubAnchor` (enforcing grand fixed hub craftsmanship floors and rejecting bare placeholders)
  - Optional hooks in `validateSaveEnvelope` and `validateAssetEntryDescriptor` only triggered when optional Wave 8 fields are present.
- `src/contracts/contract-lock.json`: Updated atomically keeping `contractVersion: 1`, `compatibleRange: { min: 1, max: 1 }`, and exact SHA-256 digests + byte counts for all `26` contract files.

### 1.4 Verification Suite
- `tests/wp/A8-01/wave8-contracts.test.js`: 11 tests covering all 7 new `.d.ts` files, `@internal` `HiddenFortuneVector` guard, 26-file SHA-256 lock, all 8+ new validators, Track C permission boundary, anti-placeholder hub enforcement, and legacy `SaveEnvelope` / `AssetEntryDescriptor` backward compatibility.

---

## 2. Verification Results

| Gate / Command | Result |
|---|---|
| `npm run eng:contracts` | **PASS** (`contractVersion=1, 26/26 locked files verified via SHA-256, 26 polymorphic base classes aligned`) |
| `npm run eng:packs` | **PASS** (`60 pack(s), 1333 asset entry/entries, 223 file(s) audited — 0 violations`) |
| `node --test tests/wp/A8-01/*.test.js` | **PASS** (`11/11 passed, 0 failed`) |
| `node --test tests/wp/WP-00-01/*.test.js` | **14/15 passed, 1 expected Wave-0 hardcoded-count failure** (`tests/wp/WP-00-01/contracts.test.js:508` asserts `onDiskFiles.length === 19` from Wave 0 instead of `>= 19` / `26`) |

---

## 3. Integrator Action Required (Outside `A8-Contracts` Ownership)

Because `A8-Contracts` strictly obeyed file ownership (`src/contracts/**`, `tests/wp/A8-01/**`, `docs/engineering/handoffs/A8-Contracts.md`), two legacy Wave-0 tests still hardcode the pre-Wave-8 file count `19` (now `26` after adding the 7 additive Wave 8 `.d.ts` contracts):
1. `tests/wp/WP-00-01/contracts.test.js:508` — `assert.equal(onDiskFiles.length, 19, 'Expected 18 .d.ts files + validators.js')` (update to `26` or `>= 19` matching `Object.keys(lock.files).length`)
2. `tests/wp/WP-00-02/engineering.test.js:429` — `assert.equal(res.stats.verifiedFilesCount, 19)` (update to `26` or `>= 19`)
3. Optional: `scripts/engineering/check-contracts.mjs:37` (`REQUIRED_CONTRACT_FILES`) may also add the 7 new Wave 8 `.d.ts` files during I8 integration so they become permanently required alongside the original 19.
