# NPC & Player Diversity Guide (Modular Anatomy, Faces & Cultural Mantles)

Developer reference indexing all **17** playable races, **12** dual-style face presets, **15** procedural hairstyles (**+16** legacy catalog hair IDs), **12** beards, **8** eyebrows, **14** delta-patch surface marks, **6** sculpted face accessories, **11** modular race anatomy modules, and the **6** Wave 11C-1 regional cultural body mantles.

Related SSOT references: `docs/subsystems/character_pipeline.md`, `data/characters/face_profiles.json`, `data/characters/race_appearance_profiles.json`, `data/characters/palette_sets.json`, `data/characters/body_profiles.json`, `data/characters/rig_profiles.json`, `data/characters/appearance.schema.json`, and `docs/architecture_research/semantic_material_table.json`.

> Garment/wardrobe rule: clothing and wardrobe catalogs (`data/characters/cultural_wardrobes.json`, `data/characters/steppe_outfits.json`) are intentionally frozen. Regional NPC/player silhouette diversity is expanded via non-destructive pure-voxel overlays in `src/content/packs/races_classes/modular_parts/cultural_mantles_and_scarves.js`.

---

## 1. Dual Face Style Contract & Shared Core

All character parts build on the shared `0.010 m` grid (`rigVersion = "avatar20_face5_v2"`) via `src/avatar/ReusableHumanoidAnatomyCore.js`, `src/avatar/HeadModule.js`, `src/avatar/AppearanceComponents.js`, `src/avatar/CharacterAssembler.js`, and `src/avatar/RaceAppearanceAdapter.js`:

- **`sculpted_c3`** (default): Option B / Rev C3 recessed `4 x 2` voxel eyes (`recessDepthV = 1`), single catchlight, dedicated `eye_cornea` (mat 30), `eyelid_skin` (mat 31), and `skin_living` (mat 32) channels, zero closed-blink iris leak, 17 expressions.
- **`planar_noir`**: Option A architectural `2 x 2 x 2` (`0.02 m`) macro-block head with minimalist `2 x 4` graphic eyes (`recessDepthV = 0`) and species overrides for the 5 split races.
- Zero `'matte_voxel'` on sculpted parts, zero static fluids, zero `three` imports inside `src/content/packs/`, and strict single-component connectivity (`rawPruned === 0`).

---

## 2. Seventeen Playable Races (`data/characters/race_appearance_profiles.json`)

| # | Race ID | Default Polity | Key Modular File / Tier |
| --- | --- | --- | --- |
| 1 | `c2_rc_race_morningstar_human` | `kingdom_morningstar` | Core humanoid (`sculpted_c3` / `planar_noir`) |
| 2 | `c2_rc_race_steppe_nomad_human` | `neutral_steppe_nomad_khanate` | Core humanoid (`src/avatar/SteppeNomadBody.js`) |
| 3 | `c2_rc_race_wood_elf` | `concord_emerald_bough` | `src/content/packs/races_classes/modular_parts/elven_ears_parts.js` |
| 4 | `c2_rc_race_astral_high_elf` | `neutral_astral_monastic_order` | `src/content/packs/races_classes/modular_parts/elven_ears_parts.js` |
| 5 | `c2_rc_race_underdark_drow` | `neutral_mistfen_apothecary_coven` | `src/content/packs/races_classes/modular_parts/underdark_drow_parts.js` |
| 6 | `c2_rc_race_copperanvil_shield_dwarf` | `commonwealth_copperanvil` | `src/content/packs/races_classes/modular_parts/dwarven_braid_parts.js` |
| 7 | `c2_rc_race_deepforge_gold_dwarf` | `commonwealth_copperanvil` | `src/content/packs/races_classes/modular_parts/dwarven_braid_parts.js` |
| 8 | `c2_rc_race_rivervale_lightfoot_halfling` | `kingdom_morningstar` | Core humanoid (petite body profile) |
| 9 | `c2_rc_race_clockwork_rock_gnome` | `neutral_clockwork_relic_expedition` | `src/content/packs/races_classes/modular_parts/gnome_clockwork_parts.js` |
| 10 | `c2_rc_race_diplomat_half_elf` | `kingdom_greyharbor_south` | Core humanoid (elven-balanced profile) |
| 11 | `c2_rc_race_ironthorn_half_orc` | `marches_ironthorn` | `src/content/packs/races_classes/modular_parts/half_orc_parts.js` |
| 12 | `c2_rc_race_dawn_aasimar` | `kingdom_morningstar` | `src/content/packs/races_classes/modular_parts/aasimar_parts.js` |
| 13 | `c2_rc_race_cinder_tiefling` | `kingdom_greyharbor_south` | `src/content/packs/races_classes/modular_parts/tiefling_parts.js` |
| 14 | `c2_rc_race_ancient_dragonborn` | `marches_ironthorn` | `src/content/packs/races_classes/modular_parts/dragonborn_parts.js` |
| 15 | `c2_rc_race_frostspine_goliath` | `marches_ironthorn` | `src/content/packs/races_classes/modular_parts/goliath_parts.js` |
| 16 | `c2_rc_race_astral_bladekin` | `neutral_astral_monastic_order` | `src/content/packs/races_classes/modular_parts/astral_bladekin_parts.js` |
| 17 | `c2_rc_race_sporelight_myconid_kin` | `neutral_mistfen_apothecary_coven` | `src/content/packs/races_classes/modular_parts/myconid_kin_parts.js` |

Runtime hub: `src/content/packs/races_classes/modular_parts/_modular_race_runtime.js` wires all 11 modular race anatomy files (5 split-species, 1 Goliath lithic overlay, 5 Wave 3B overlay suites) onto the shared humanoid contract.

---

## 3. Facial Customization Axes (`data/characters/face_profiles.json`)

| Axis | Count | Canonical IDs |
| --- | --- | --- |
| Face Presets (`facePresets`) | 12 | `steppe_heroic_01`, `steppe_face_02`, `heartland_oval_03`, `nordic_square_04`, `elven_refined_05`, `hearth_broad_06`, `coastal_angular_07`, `noble_chiseled_08`, `veteran_weathered_09`, `noble_aquiline_10`, `rugged_frontier_11`, `ethereal_serene_12` |
| Hairstyles (`hairstyles`) | 15 | `steppe_braid_03`, `short_crop_01`, `high_ponytail_02`, `shoulder_waves_04`, `topknot_bun_05`, `twin_braids_06`, `shaved_close_07`, `ranger_swept_08`, `braided_crown_09`, `coiled_afro_10`, `noble_ringlets_11`, `asymmetric_undercut_12`, `orc_bone_topknot_13`, `drow_silver_braids_14`, `elder_receding_15` |
| Legacy Hair Bridge (`catalogHairAssetIds`) | 16 | `c6_rc_hair_fluffy_curled_bun`, `c6_rc_hair_high_ponytail`, `c6_rc_hair_shoulder_long`, `c6_rc_hair_sidepart_fringe`, `c6_rc_hair_twin_braids`, `c6_rc_hair_wavy_short`, `c6_rc_hair_wolftail_shag`, `c6_rc_hair_woodpin_updo`, `c7_cloth_hair_braided_silk_plait`, `c7_cloth_hair_choppy_bangs_long`, `c7_cloth_hair_high_long_ponytail`, `c7_cloth_hair_high_swordsman_topknot`, `c7_cloth_hair_shoulder_twin_braids`, `c7_cloth_hair_straight_back_long`, `c7_cloth_hair_twin_loop_ear_plaits`, `c7_cloth_hair_wavy_flowing_locks` |
| Beards (`beards`) | 12 | `short_trimmed_01`, `steppe_mustache_goatee_02`, `full_ranger_03`, `dwarf_braided_beard_01`, `stubble_shadow_04`, `chin_curtain_05`, `sea_captain_fork_06`, `mutton_chops_07`, `dwarf_twin_braids_08`, `sage_long_beard_09`, `noble_vandyke_10`, `alpine_hermit_11` |
| Eyebrows (`eyebrows`) | 8 | `straight_02`, `arched_refined_01`, `thick_veteran_03`, `stern_angled_04`, `soft_slender_05`, `bushy_sage_06`, `scar_split_07`, `sharp_elven_08` |
| Delta-Patch Marks (`tattooScars`) | 14 | `scar_left_cheek_02`, `scar_brow_slash_01`, `tattoo_steppe_chevron_01`, `tattoo_sun_forehead_01`, `paint_hunt_stripes_01`, `freckle_bridge_01`, `scar_nose_bridge_03`, `tattoo_rune_temple_02`, `mark_goliath_lithic_bands_01`, `mark_forge_burn_scar_01`, `mark_frostbite_blush_01`, `mark_druid_vine_tattoo_01`, `mark_drow_house_sigil_01`, `mark_astral_starchart_01` |
| Face Accessories (`faceAccessories`) | 6 | `acc_monocle_brass_01`, `acc_eyepatch_left_01`, `acc_tinker_goggles_01`, `acc_forehead_chain_01`, `acc_iron_halfmask_01`, `acc_scholar_spectacles_01` |
| Ear/Horn Attachments (`earHornAttachments`) | 12 | `human_default`, `elf_pointed_01`, `dwarf_sturdy_01`, `orc_tusk_ear_01`, `tiefling_swept_horns_01`, `draconic_crest_horns_01`, `beastkin_cat_ear_01`, `beastkin_fox_ear_01`, `aasimar_halo_01`, `dragonborn_crest_horns_02`, `bladekin_fin_ears_01`, `myconid_spore_cap_01` |

Additional micro-axes in `data/characters/face_profiles.json`: 6 `eyeShapes`, 6 `noseStyles`, 6 `mouthStyles`, and 17 expressions (12 canonical + 5 `extendedExpressions5`). Delta-patch marks bake via `scripts/export/wardrobe/compile-studio-parts.mjs` into `godot/data/studio_parts_v1.json` (strictly under 8 MB) and mount dynamically in `godot/scripts/studio_stage_cosmetics.gd`.

---

## 4. Wave 11C-1 Cultural Mantles, Fur Collars & Travel Cloaks

Source module: `src/content/packs/races_classes/modular_parts/cultural_mantles_and_scarves.js`
Unit test suite: `tests/cultural-mantles-and-scarves.test.js`

Pure zero-`three` non-destructive overlay module built strictly from canonical `semantic_material_table.json` keys (`fabric`, `fur`, `silk`, `brass`, `iron`, `foliage`, `emissive_rune`).

| # | Mantle ID | Polity ID | Key Materials | Silhouette Summary |
| --- | --- | --- | --- | --- |
| 1 | `mnt_morningstar_crimson_tabard_cape` | `kingdom_morningstar` | `fabric`, `silk`, `brass` | Knightly crimson shoulder mantle, notched tabard bib, brass sun-clasp pins, draped chest cord, pleated gold-trimmed back cape. |
| 2 | `mnt_copperanvil_forge_bronze_pauldron_wrap` | `commonwealth_copperanvil` | `brass`, `iron`, `fur`, `fabric` | Asymmetrical riveted bronze right pauldron with high neck flange, thick brown shearling left collar, diagonal iron-buckled baldric. |
| 3 | `mnt_emeraldbough_oakleaf_druid_shawl` | `concord_emerald_bough` | `foliage`, `fabric`, `silk`, `brass` | Three-tier serrated emerald oak-leaf shawl, pale-birch folded woodland cowl hood, golden acorn throat clasp, pointed leaf-tail drape. |
| 4 | `mnt_ironthorn_snowwolf_fur_greatcollar` | `marches_ironthorn` | `fur`, `iron`, `fabric` | Heavy frosted silver-grey alpine wolf-pelt greatcollar, twin iron clasps, draped chest chain, fur-bordered slate cloak. |
| 5 | `mnt_steppe_nomad_woven_scarf_sash` | `neutral_steppe_nomad_khanate` | `fabric`, `silk`, `brass` | Coiled banded crimson/ochre/indigo wool throat scarf, diagonal fringed chest sash, brass slider ring, trailing back tail. |
| 6 | `mnt_drow_highcollar_spidersilk_mantle` | `underdark_drow_enclave` | `silk`, `iron`, `fabric`, `emissive_rune` | Swept upturned dark-plum spider-silk high collar, wrought-silver filigree wings, violet rune throat brooch, split swallow-tail banners. |

Note: `mnt_drow_highcollar_spidersilk_mantle` uses polity label `underdark_drow_enclave` and pairs primarily with `c2_rc_race_underdark_drow` (whose default overworld polity in `data/characters/race_appearance_profiles.json` is `neutral_mistfen_apothecary_coven`).

### Public Module API

- `CULTURAL_MANTLE_IDS`: frozen array of the 6 canonical mantle IDs.
- `CULTURAL_MANTLE_MATERIAL_KEYS`: frozen allowlist of 7 semantic material keys.
- `CULTURAL_MANTLE_CATALOG`: metadata per mantle (`polityId`, `raceAffinities`, `shoulderPadBounds`, `materialKeys`, `paletteHex`, `asymmetric`, `hasEmissiveClasp`, `silhouette`).
- `getCulturalMantleSpec(mantleId)`: returns the catalog spec or throws on unknown ID.
- `applyCulturalMantleOverlay(grid, torsoSpec, mantleId, options)`: writes onto empty voxels around the torso envelope (`allowOverwrite: false` by default), preserves head/face clearance for both `sculpted_c3` and `planar_noir`, returns placement and connectivity stats.
- `buildStandaloneMantlePreview(mantleId, options)`: returns a grounded `BuiltAssetHandle` (`y === 0`) ready for `scripts/engineering/render-voxel-contact-sheet.mjs`.
- `buildAllCulturalMantlePreviews(options)`: convenience map of all 6 standalone handles.

---

## 5. Verification & Visual QA Commands

- `node --test tests/cultural-mantles-and-scarves.test.js`: verifies standalone builds, live torso overlays across both face styles, zero floating voxels (`rawPruned === 0`), zero `'matte_voxel'`, zero static fluids, zero `three` imports, unique occupancy hashes, doc link integrity, and hygiene.
- `node --test tests/modular-race-parts-wave3.test.js`: verifies the 5 Wave 3B modular race anatomy suites.
- `node scripts/engineering/render-voxel-contact-sheet.mjs`: renders 6-angle offline LOD0 PNG contact sheets and dual-face comparison sheets without a browser or GPU.
- `npm run eng:ssot-governance -- --strict`: repository governance and hygiene verification.
