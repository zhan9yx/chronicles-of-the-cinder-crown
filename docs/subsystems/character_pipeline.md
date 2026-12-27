# Character Pipeline (Dual Face Style & Modular SSOT)

Authoritative architecture reference for the 17-race modular character system, dual face styles (`sculpted_c3` and `planar_noir`), authoritative JSON catalogs, `studio_parts_v1.json` baking, Rust `character_v2` validation, and Godot 4.7 runtime loading.

---

## 1. Dual Face Styles

Every playable race and customization part supports two parallel styles on the shared `0.010 m` character grid (`rigVersion = "avatar20_face5_v2"`):

| Style ID | Default | Macro Block | Eye Geometry | Description |
| --- | --- | --- | --- | --- |
| `sculpted_c3` | Yes | `1 x 1 x 1` (`0.01 m`) | `4 x 2`, recess `1 v` | Option B / Rev C3 recessed voxel eyes, single catchlight, `eye_cornea` (mat 30) / `eyelid_skin` (mat 31) / `skin_living` (mat 32), zero closed-blink iris leak. |
| `planar_noir` | No | `2 x 2 x 2` (`0.02 m`) | `2 x 4`, recess `0 v` | Option A architectural planar noir style with crisp fitted silhouettes and dedicated split-species overrides for all 5 split races (`dragonborn`, `myconid`, `tiefling`, `bladekin`, `aasimar`). |

Omitting `faceStyle` in any recipe, JSON payload, or save always resolves to `"sculpted_c3"`.

---

## 2. Authoritative Data Catalogs (`data/characters/`)

Never edit `godot/data/characters/*.json` directly. Always edit `data/characters/` and run the exporter.

| Canonical Source | Purpose |
| --- | --- |
| `data/characters/face_profiles.json` | All modular facial axes: **12** `facePresets` (8 legacy + 4 Wave 5B-1: `veteran_weathered_09`, `noble_aquiline_10`, `rugged_frontier_11`, `ethereal_serene_12`), **6** `eyeShapes`, **6** `noseStyles`, **6** `mouthStyles`, **15** `hairstyles` (each with `hair.default`, `hair.under_hat`, `hair.under_helmet`, `hair.hidden_regions`), **8** `eyebrows`, **12** `beards`, **12** `earHornAttachments`, **14** `tattooScars`, **6** `faceAccessories`, `extendedExpressions5` (12 + 5 = 17 total), plus `catalogHairAssetIds` bridging the 16 legacy `c6_rc_hair_*` / `c7_cloth_hair_*` garment assets. |
| `data/characters/race_appearance_profiles.json` | All **17** playable races (`raceOrder`), modularity tiers (`full_modular_v2`, `adapter_projected`, `needs_sculpt_split`), `planarNoirHeadProfile`, allowed preset/hair/brow/beard/mark/accessory pools, and palette policies. |
| `data/characters/palette_sets.json` | Skin, hair, iris, brow, mark, and regional dye palettes with weights and race gates. |
| `data/characters/body_profiles.json` | Body archetypes, permille ranges, and reference metrics. |
| `data/characters/rig_profiles.json` | Per-race stature, limb proportions, eye pupil defaults, and required accommodations. |
| `data/characters/appearance.schema.json` | JSON Schema contract synced 100% with `face_profiles.json`: `FaceStyleId` (2), `FacePresetId` (12), `EyeShapeId` (6), `NoseStyleId` (6), `MouthStyleId` (6), `HairstyleId` (15) + `CatalogHairAssetId` (16), `EyebrowId` (8), `BeardId` (12), `EarHornAttachmentId` (12), `TattooScarId` (14), `FaceAccessoryId` (6). |

---

## 3. Build, Export, and Mirror Pipeline

```text
data/characters/*.json + src/avatar/{HeadModule,AppearanceComponents}.js
  1) node scripts/export/wardrobe/package-character-data.mjs
       -> mirrors 6 JSON catalogs into godot/data/characters/*.json (--check supported)
  2) node scripts/export/wardrobe/compile-studio-parts.mjs
       -> bakes godot/data/studio_parts_v1.json (gzipped GLB per part, --check supported)
       -> size budget: strictly < 8 MB (currently 5.62 MiB / 5,890,089 bytes for 708 parts)
  3) cargo build / cargo test (rust/seed_core)
       -> REQUIRED because appearance.rs embeds catalogs via include_str!
```

### Critical Size Engineering Rule: Delta-Patch Marks
`tattooScars` are baked in `compile-studio-parts.mjs` as compact per-face delta patches (`facePresetId/markId`, only the tinted exterior `skin_living` voxels biased `+0.0005 m` along vertex normals), matching `eye_shape/*`, `nose/*`, and `mouth/*`. Godot loads them into the `mark_patch` optional slot in `godot/scripts/studio_stage_cosmetics.gd` on top of the cached plain face mesh. This keeps `studio_parts_v1.json` at **5.62 MiB** (`347 sculpted_c3 + 361 planar_noir = 708` parts) instead of > 10 MB with full-head mark duplicates.

### Rust `include_str!` Rebuild Requirement
`rust/seed_core/src/character_v2/appearance.rs` embeds:
- `data/characters/rig_profiles.json`
- `data/characters/palette_sets.json`
- `data/characters/cultural_wardrobes.json`

via `include_str!`. Any edit to those files requires rebuilding `seed_core` / `seed_gdext` so compiled binaries and tests pick up the updated catalogs.

---

## 4. Modular Race Part Suites & Cross-Engine Parity

Under `src/content/packs/races_classes/modular_parts/` (**12** JS files: `_modular_race_runtime.js` plus **11** modular part modules covering 13 playable races across both `sculpted_c3` and `planar_noir`):

| Group | Modules & Playable Races | Registry / Runtime |
| --- | --- | --- |
| 5 Split Species | `aasimar_parts.js` (`dawn_aasimar`), `tiefling_parts.js` (`cinder_tiefling`), `dragonborn_parts.js` (`ancient_dragonborn`), `astral_bladekin_parts.js` (`astral_bladekin`), `myconid_kin_parts.js` (`sporelight_myconid_kin`) | `SPECIES_SCULPT_SPLIT_MODULES` in `RaceAppearanceAdapter.js` |
| 1 Goliath Overlay | `goliath_parts.js` (`frostspine_goliath`: `mark_overlay_goliath_lithic_bands`) | `CharacterAssembler.js` + `_modular_race_runtime.js` |
| 5 Wave 3B Overlay Suites (7 races) | `half_orc_parts.js` (`ironthorn_half_orc`), `underdark_drow_parts.js` (`underdark_drow`), `elven_ears_parts.js` (`astral_high_elf`, `wood_elf`), `gnome_clockwork_parts.js` (`clockwork_rock_gnome`, respects hat hide), `dwarven_braid_parts.js` (`copperanvil_shield_dwarf`, `deepforge_gold_dwarf`) | `MODULAR_RACE_OVERLAY_MODULES` (non-destructive overlays) |

| Layer | Files |
| --- | --- |
| JS Sculptors | `src/avatar/HeadModule.js`, `src/avatar/AppearanceComponents.js`, `src/avatar/ReusableHumanoidAnatomyCore.js`, `src/avatar/CharacterAssembler.js`, `src/avatar/RaceAppearanceAdapter.js` |
| Rust Validation | `rust/seed_core/src/character_v2/types.rs` (`FACE_STYLE_ALLOWLIST_2`, `WAVE8B_MISFILED_HAIR_IDS_16`), `appearance.rs` (`FACE_PRESET_ALLOWLIST_12`, `HAIRSTYLE_ALLOWLIST_15`, `EYEBROW_ALLOWLIST_8`, `BEARD_ALLOWLIST_12`, `TATTOO_SCAR_ALLOWLIST_14`, `FACE_ACCESSORY_ALLOWLIST_6`, `EAR_HORN_ATTACHMENT_ALLOWLIST_12`, plus legacy constants retained for compat), `transactions.rs` (`AppearanceEditTx`), `mod.rs` (`resolve_effective_mount_slots`) |
| Godot Runtime | `godot/scripts/appearance_draft.gd`, `godot/scripts/character_save_adapter.gd`, `godot/scripts/studio_stage_cosmetics.gd`, `godot/scripts/studio_stage_avatar.gd`, `godot/scripts/studio_stage.gd`, `godot/scripts/studio_ui.gd`, `godot/scripts/character_customizer.gd`, `godot/scripts/npc_appearance_presenter.gd` |

Hair-vs-headwear rule: equipping a hat or helmet switches `renderVariant` (`hair.under_hat` / `hair.under_helmet`) without ever mutating the saved `hairstyleId`.

Note: garments/wardrobe items and indices (`cultural_wardrobes.json`, `steppe_outfits.json`, `wardrobe_*`) are frozen by user mandate; do not modify them during character customization updates.

---

## 5. Do NOT Reinvent

| Need | Reuse This SSOT | Do Not Build |
| --- | --- | --- |
| Modular hair/beard/brow/mark/acc IDs | `data/characters/face_profiles.json` | Separate ID arrays in UI or NPC spawners |
| Race allowed option pools | `data/characters/race_appearance_profiles.json` | Hardcoded `if race == ...` blocks |
| Godot baked face/hair/patch GLBs | `godot/data/studio_parts_v1.json` via `compile-studio-parts.mjs` | Runtime voxel meshing duplicates in GDScript |
| Legacy garment hair routing | `catalogHairAssetIds` + `WAVE8B_MISFILED_HAIR_IDS_16` | Mutating catalog `hostSlot = "headwear_hat"` |
| Sculpt quality gates | `eye_cornea` / `eyelid_skin` / `skin_living`, zero `matte_voxel`, 1 connected component | Flat painted eyes or disconnected voxel strips |
