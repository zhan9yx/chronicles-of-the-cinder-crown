# A8-Core Handoff: Permanent Identities, Grand Hub Topology, Tunable Rarity Config, Hidden Luck & Reward Catalog

- **Work Package**: `A8-Core` (Track A, Wave 8 Foundations for 《烬冠之门》)
- **Strict File Ownership**:
  - `src/core/IdentityIds.js` (new)
  - `src/core/GrandHubTopologySpec.js` (new)
  - `src/core/RarityTuningConfig.js` (new)
  - `src/core/HiddenLuckService.js` (new)
  - `src/core/RewardCatalog.js` (new)
  - `src/core/index.js` (additive barrel exports preserving `EventBus`, `CommandBus`, `ResourceScope`)
  - `tests/wp/A8-02/core-rarity-luck-hubs.test.js` (new)
  - `docs/engineering/handoffs/A8-Core.md` (this document)

---

## 1. Deliverables Summary

| Module | Role & Key Exports |
|---|---|
| `src/core/IdentityIds.js` | Permanent decoupled identities solving `P0-5`. Defines all 11 canonical typed prefixes (`prof_`, `pass_`, `world_`, `camp_`, `room_`, `peer_`, `actor_`, `inst_`, `enc_`, `plot_`, `bp_`), collision-free runtime generators (`createIdentityId`, `createProfileId`..`createBlueprintId`), deterministic V1–V20 migration derivation (`deriveMigrationId`, `createMigrationIdManifest`), strict decoupling validation (`validateDecoupledIdentityBundle`, `parseIdentityId`, `isValidIdentityId`, `assertValidIdentityId`), short seed digest (`computeShortDigest`), and world-scoped idempotent claim keys (`computeRewardClaimKey`). |
| `src/core/GrandHubTopologySpec.js` | Authoritative `L0` Fixed Hub Topology Spec (`GRAND_HUB_TOPOLOGY_VERSION = 1`) for all **5 fixed hubs ("四城一港")** plus `OFFICIAL_STANDARD_WORLD_PRESETS` (`standard_01`). Upgrades sparse `enclave_caravan_greysail_cove_port` via `resolveHubAnchorByLegacyId()` to **`hub_grand_freeport`** (`220m x 180m`, 3 elevation terraces, **9 rich handcrafted districts**, 21 service sockets, 5 arrival sockets, 3 road ports, 3 harbor ports, 7 exhibit sockets, `zeroBareWalls: true`). Upgrades all 4 Royal Capital Core Plazas (`144m–160m` square, 5–6 signature districts each) with explicit sockets, ports, exhibits, protected zones, and craftsmanship budgets. |
| `src/core/RarityTuningConfig.js` | Pure-data, 1-number-tunable rarity configuration (`RARITY_PLAN_VERSION = 1`). Exports `DEFAULT_RARITY_TUNING_PROFILE` and 4 validated presets (`STANDARD_BALANCED`, `GENEROUS_ADVENTURE`, `SCARCE_HARDCORE`, `DEBUG_FAST_DISCOVERY`) covering all 5 encounter tiers (`T0..T4`) with `minPerWorld`, `maxPerWorld`, `perPolityMin`, `baseDiscoveryWeight`, `luckSensitivity`, `refreshAllowed`, `refreshCooldownDays`, `crossSaveRepeatDecay`, `lifeLineMinGuarantee`, `adventureLineMinGuarantee`, independent `itemQualityWeights` (capping legendary quality well below legacy 60% inflation), and `provenanceClassRules`. Exports `createRarityTuningProfile()`, `validateRarityTuningProfile()`, `computeEffectiveTierDistribution()`, `rollWeightedEncounterTier()`, `rollItemQualityForTier()`, and `evaluateProvenanceClassRule()`. |
| `src/core/HiddenLuckService.js` | Private hidden fortune system stored on `CharacterPassport.hiddenFortune` (`baseLuck`, `karmaStreak`, `blessingShift`, `fateTurbulence`, `misfortuneDebt`). Enforces strict UI privacy in `getPublicFortuneView()` — returns ZERO raw numbers, ONLY one of 5 i18n-keyed omen bands (`quiet_stars`, `warm_breeze`, `keen_wind`, `gilded_omen`, `storm_shadow`) + grounded flavor copy. Provides pure deterministic gameplay hooks `computeEncounterGenerationBias()` (respects world budget exhaustion), `evaluateEventDevelopmentTwist()` (both serendipitous turns and high-stakes grim/turbulent twists), and `recordOutcomeEcho()` (immutable mean-reverting karmic drift preserving permanent `baseLuck`). |
| `src/core/RewardCatalog.js` | Immutable read-only unified reward registry (`RewardCatalog`, `createDefaultRewardCatalog()`) covering all **7 canonical categories** (`weapon`, `armor_relic`, `skill_art`, `rare_affix`, `title`, `signature_appearance`, `life_masterwork`, plus Section 2.6 aliases) across `T0..T4` with 27 baseline entries spanning both combat and slow-life masterworks. Includes `validateRewardPowerBudget()` enforcing `V19_ANTI_INFLATION_CAPS` + Section 2.10 redlines, plus `buildProvenanceStamp()`, `appendProvenanceTransfer()`, and `formatProvenanceSummary()` (short seed digest only, immutable origin on custody transfers, non-unique offspring pedigree tracking). |
| `src/core/index.js` | Additive barrel re-exporting all 5 A8-Core modules while preserving `EventBus`, `CommandBus`, `ResourceScope`. |

---

## 2. Downstream Integration Notes (Track A / Track B / Track C)

### For `A8-Save` & `I8` (Save Portability & Runtime Wiring)
- Use `deriveMigrationId(kind, namespace, legacyKey)` or `createMigrationIdManifest(namespace)` when splitting V1–V20 saves into `CharacterPassport` + `WorldInstance` so repeated migrations always emit identical canonical `pass_mig_*`, `world_mig_*`, and `inst_mig_*` IDs.
- Initialize `CharacterPassport.hiddenFortune` via `createInitialHiddenFortune(passportId)` on new characters (and deterministically on migrated characters); NEVER expose `hiddenFortune` numeric fields in HUD/status UI — call `getPublicFortuneView(passport.hiddenFortune)` only in shrine/fortune-teller/rumor dialogues.
- Run `validateDecoupledIdentityBundle()` during join handshake and save commit to enforce `P0-5`.

### For Track B (`B6-01`, `B6-04`, `B6-08`, `B6-09`)
- **`B6-01` (`HubTopology.js` / `MacroWorldGraph.js`)**: Import `GRAND_HUB_ANCHORS`, `resolveHubAnchorByLegacyId('enclave_caravan_greysail_cove_port')`, and reserve every hub's `protectedZones` + `proceduralBuildingExclusionMarginM` before placing procedural outer buildings. Wire `roadPorts` and `harborPorts` to macro road/shipping graphs, and respect `craftsmanshipBudget` (`zeroBareWalls: true`, `maxBareWallSpanM <= 4.2m`).
- **`B6-04` (`CampaignDraft` / `CampaignFactory`)**: Bind official curated continent creation to `getOfficialWorldPreset('standard_01')` and allow world creation presets to choose `RARITY_TUNING_PRESETS` or override via `createRarityTuningProfile()`.
- **`B6-08` (Rare Encounter Engine)**: Use `computeEffectiveTierDistribution()`, `rollWeightedEncounterTier()`, `computeEncounterGenerationBias()`, and `evaluateEventDevelopmentTwist()` with host-authoritative RNG streams; pass remaining per-tier counts via `worldRemainingByTier` so luck never breaks world budgets.
- **`B6-09` (`RewardGrantService`)**: Bind against `createDefaultRewardCatalog()` as the read-only definition source, generate claim locks with `computeRewardClaimKey()`, stamp granted uniques with `buildProvenanceStamp()`, and render UI tooltips via `formatProvenanceSummary()`.

### For Track C (`C8` / `C9` Asset Factory)
- **`pack_c8_greysail_freeport` & `pack_c8_capital_core_plazas`**: Author full handcrafted multi-story suites aligned to the 9 Freeport districts (`220m x 180m`, 3 terraces) and 4 Capital district footprints in `GRAND_HUB_ANCHORS`, exposing matching `serviceSockets`, `arrivalSockets`, `exhibitSockets`, and `cameraSightlineCorridors`.
- Every reward asset referenced by `RewardCatalog` must respect `appearanceSpec.permanentFullBodyGlow: false` (distinctive silhouettes, dual-dye material zones, soft cloth drape, zero neon glow).

---

## 3. Verification Results

- `node --test tests/wp/A8-02/*.test.js tests/wp/WP-00-05/*.test.js`: **32 / 32 passed** (17/17 `A8-02`, 15/15 `WP-00-05`).
- `node scripts/engineering/check-copy-and-ip.mjs --strict src/core tests/wp/A8-02`: **0 errors, 0 warnings** (10 files scanned).
- `npm run build`: verified clean production Vite bundle.
