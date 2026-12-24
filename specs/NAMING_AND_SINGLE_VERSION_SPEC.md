# Single-Version-Only & Unified Asset Naming Specification

> **Status**: Permanent Repository Standard (v1, enforced in CI)
> **Machine-Readable Spec**: [`data/asset_standards/canonical_naming.v1.json`](../data/asset_standards/canonical_naming.v1.json)
> **Alias Registry**: [`data/asset_standards/asset_id_aliases.v1.json`](../data/asset_standards/asset_id_aliases.v1.json)
> **Consolidation Ledger**: [`data/asset_standards/single_version_merge_traits_pending.json`](../data/asset_standards/single_version_merge_traits_pending.json)
> **CI Gate**: `node scripts/engineering/check-single-version-naming.mjs`

---

## 1. Permanent Single-Version-Only Rule (Dual-Variant Coexistence Retired)

As of 2026-12-24 (`206522b1`), the legacy dual-variant (`v1` / `v2` / `variantB`) architecture is **permanently retired**. Every asset concept in the catalog has **one single gold canonical version**.

### Hard Invariants
1. **Zero Multi-Version Exposure**: `0` catalog entries may expose `styleVariants` (with `> 1` key), `variantB`, `hasDualVariant: true`, or `defaultStyleVariant`.
   - The sole explicit non-versioning exemption is `race_steppe_nomad_human` (modular outfit showcase preview, not a legacy version split).
2. **Zero `legacy_welded_fallback`**: `0` garments, creatures, or avatars may ship or fall back to `legacy_welded_fallback`.
3. **Zero Pending Merge Traits**: `mergeTraitsPending` in [`data/asset_standards/single_version_merge_traits_pending.json`](../data/asset_standards/single_version_merge_traits_pending.json) must remain strictly empty (`[]`, `0` entries). All 696 historical dual-variant assets (677 pure-v1 retired + 1 humpback whale merged in QA-Wave-33 + 18 inline complexes merged in QA-Wave-35) are 100% consolidated.
4. **In-Place Upgrades Only**: Future improvements to any existing asset must upgrade that asset in place while preserving its canonical `entry.id`, voxel precision, relief, texture, and interactive contracts. Never fork a second version side-by-side.
5. **Retired Showcase Switcher**: `asset-viewer.html` must not expose `style-variant-bar`, `btn-style-v1`, `btn-style-v2`, or `btn-filter-dual-variant`. Legacy `?variant=` URL parameters are gracefully ignored.

---

## 2. Canonical `entry.id` Format (All New Assets)

All **new** assets added to the repository must use the canonical three-part lowercase snake_case identifier:

```text
<cat>_<scope>_<concept_snake>
```

- Regex: `^[a-z]{2,4}_[a-z]{2,6}_[a-z][a-z0-9_]{1,56}$` (max 64 characters, ASCII lowercase + digits + underscore only).
- **16 Runtime Category `<cat>` Prefixes** (strictly aligned to `loadAssetCatalog()` categories and `canonical_naming.v1.json`):

| Runtime `category` | Canonical `<cat>` Prefix | Example New `entry.id` |
|---|---|---|
| `building` | `bld` | `bld_fpt_customs_weighhouse` |
| `complex` | `cplx` | `cplx_cap_royal_observatory_court` |
| `furnishing` | `furn` | `furn_tav_carved_oak_counter` |
| `prop` | `prop` | `prop_univ_brass_sextant` |
| `dish_tableware` | `dish` | `dish_fpt_spiced_crab_platter` |
| `relic` | `rel` | `rel_run_sunstone_astrolabe` |
| `flora` | `flr` | `flr_alp_frost_juniper_shrub` |
| `biome_wonder` | `wdr` | `wdr_cst_basalt_sea_arch` |
| `weather_curtain` | `wth` | `wth_alp_windblown_snow_veil` |
| `creature` | `crt` | `crt_dw_crystalline_stalker` |
| `fauna` | `fau` | `fau_fst_red_squirrel` |
| `pet` | `pet` | `pet_univ_ginger_barn_cat` |
| `garment` | `grm` | `grm_hero_ranger_hooded_cloak` |
| `weapon_tool` | `wpn` | `wpn_ca_runed_warhammer` |
| `vessel` | `vsl` | `vsl_fpt_coastal_cargo_skiff` |
| `narrative` | `nar` | `nar_qst_harbor_charter_scroll` |

*(Specialized delivery subdomains outside the 16 runtime catalog buckets: `races_classes` -> `race`, `hair` -> `hair`, `ui_icon` -> `icon`.)*

- **Allowed `<scope>` Codes** (see `canonical_naming.v1.json` for full machine-readable list):
  - Polities/Cultures: `ms` (Morningstar), `eb` (Emerald Bough), `ca` (Copperanvil), `it` (Ironthorn), `gh` (Greyharbor), `sn` (Steppe Nomad), `as` (Astral Order), `mf` (Mistfen), `pi` (Pelagic Isles), `ck` (Clockwork)
  - Domains/Biomes/General: `univ`, `civ`, `rur`, `fpt`, `cap`, `dw`, `run`, `alp`, `dsv`, `fst`, `wet`, `cst`, `qst`, `hero`, `mc`

### Forbidden Version Tokens in ANY `entry.id`
- Regex: `(?:^|_)(?:v[2-9]|legacy|variant|alt)(?:_|$)` (case-insensitive).
- **Zero** new or existing entries may contain `_v2`..`_v9`, `_legacy`, `_variant`, or `_alt` in `entry.id`, with the sole grandfathered exception of `mc_curtain_wall_mural_kit_v2` (explicitly locked in `canonical_naming.v1.json` until its Phase 2/3 rename + alias registration).
- **Semantic Word Allowlist**: Legitimate lore/material words such as `old_beech`, `old_oak`, `new_cask`, `wave_carved`, `altar`, `basalt`, `cobalt`, `salt`, `malt` are explicitly permitted and must never be false-positived as version tags.

---

## 3. Canonical `packId`, Directories & Module Filenames (All New Assets)

- **Pack ID**: `pack_<domain>_<theme_snake>` (e.g., `pack_buildings_freeport_harbor`).
- **Module Filename**: `<concept_snake>.js` inside its domain pack folder.
- **Forbidden Prefixes on ALL New Assets & New Files**:
  - Never name new `entry.id` values, packs, directories, or `.js` files with production-wave or batch prefixes:
    `wave*_v2`, `wave*_`, `p3b_`, `p4b_`, `p4s2_`, `p5b_`, `r18_`, `w7_`, `w24_`, `laXX_`, `c<N>_`.
  - Historical files with these prefixes are grandfathered until Phase 2/3 cleanup (see Section 6).

---

## 4. Strict Display-Name Hygiene (`name` & `nameEn`)

Every catalog entry must satisfy all display-name rules:
1. **Both `name` (Chinese) and `nameEn` (English) are required and non-empty**.
2. **Genuine Chinese Localization**: `name` must contain CJK characters (`[\u3400-\u9fff]`) and must not simply copy ASCII `nameEn`.
3. **Zero Version/Variant Leakage**: Neither `name` nor `nameEn` may contain `V2`..`V9`, `v2`..`v9`, `风格变体`, `旧版`, or `新版`.
4. **Zero Dimension Suffixes**: Neither `name` nor `nameEn` may include `(Xm)` / `(X.Ym)` measurement suffixes.
5. **Zero Internal Prefixes / SHAs**: Never expose pack IDs, commit SHAs, or internal wave prefixes in user-facing labels.
6. **Character Hygiene**: Zero spaced middle-dots (`' \u00b7 '` or whitespace adjacent to `U+00B7`) and zero Unicode emoji anywhere in code, JSON, or display names.

---

## 5. Alias Registry Lifecycle (`data/asset_standards/asset_id_aliases.v1.json`)

When a duplicate concept is retired or a grandfathered legacy ID is renamed to canonical `<cat>_<scope>_<concept_snake>`:
1. Register the retired ID in [`data/asset_standards/asset_id_aliases.v1.json`](../data/asset_standards/asset_id_aliases.v1.json) under `aliases.<retiredId>` with `canonicalId`, `group`, `category`, `reason`, and `retiredAt`.
2. **Invariants enforced by CI**:
   - `canonicalId` MUST exist in live `loadAssetCatalog()`.
   - Zero self-references (`aliasId !== canonicalId`).
   - Zero alias chains forming a cycle.
3. **Deferred Catalog Removal**: If a retired ID is still hardcoded in Godot/Rust/quest/world registries, set `catalogRemovalDeferred: true` and list `blockingReferences[]` until Astra Round 6 canonical alias resolution lands; once all consumers resolve through the alias table, remove the duplicate catalog entry while preserving the alias for save compatibility.

---

## 6. Phase 2/3 Grandfathered Migration Roadmap

The 2,937 existing catalog entries remain valid and grandfathered so zero saves, Godot scenes, Rust fixtures, quest packs, or baked `.glb`/`.cvox` assets break today:
- **Phase 1 (Complete)**: 100% single-version consolidation (0/696 dual variants remaining), 100% ZH/EN display-name hygiene, `canonical_naming.v1.json` + enhanced CI gate active, `mc_curtain_wall_mural_kit_v2` locked as the sole grandfathered versioned ID.
- **Phase 2 (Round 6 — Alias Wiring)**: Wire `asset_id_aliases.v1.json` into JS `PackLoader`, Godot catalog lookup, and Rust save/world loaders; retire the 3 deferred duplicate fauna entries (`c10_amb_forest_sika_deer`, `c5_fau_woodland_red_fox`, `c5_fau_thicket_hedgehog`) and migrate `mc_curtain_wall_mural_kit_v2` to a canonical ID.
- **Phase 3 (Module Consolidation)**: Hoist `roomKit`, `atomicSpec`, `furnishingMeta`, `interactionSockets`, `kineticParts`, `fluidContainers`, and `ctx.layout` inspection builders out of legacy `r18_*`/`p3b_*`/`p4b_*`/`p4s2_*`/`p5b_*` companion files into their primary building modules (or pure-data contract sidecars), then prune the retired geometry files cleanly.

---

## 7. CI Enforcement

Run from the repository root:

```sh
node scripts/engineering/check-single-version-naming.mjs
node scripts/engineering/check-single-version-naming.mjs --json
```

The gate fails with exit code `1` on any violation of `canonical_naming.v1.json`, `asset_id_aliases.v1.json`, `single_version_merge_traits_pending.json`, multi-version exposure, un-grandfathered versioned IDs, or display-name hygiene.
