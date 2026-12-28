# Humanoid v7 Teardown 3.125 cm Body + Option-3 1.25 cm Head Specification (`HUMANOID_V7_OPTION3_SPEC.md`)

> Status: **FROZEN CANONICAL STANDARD** (User-approved 2026-12-29)
> Style ID: `teardown_v7_option3`
> Companion Machine Contract: [`data/asset_standards/humanoids.v1.json`](../../data/asset_standards/humanoids.v1.json)
> Core Modules:
> - [`src/avatar/HumanoidBodyCage.js`](../../src/avatar/HumanoidBodyCage.js)
> - [`src/avatar/ReusableHumanoidAnatomyCore.js`](../../src/avatar/ReusableHumanoidAnatomyCore.js)
> - [`src/avatar/RaceAppearanceAdapter.js`](../../src/avatar/RaceAppearanceAdapter.js)
> - [`src/content/packs/races_classes/modular_parts/v7_race_presets.js`](../../src/content/packs/races_classes/modular_parts/v7_race_presets.js)
> - [`src/content/packs/races_classes/modular_parts/_modular_race_runtime.js`](../../src/content/packs/races_classes/modular_parts/_modular_race_runtime.js)

## 1. Multi-Pitch Voxel Architecture (Locked)

All 17 canonical playable races in `pack_c2_races_classes_builds` and all 3 hero body templates in `pack_hero_avatar_exemplars` (`hero_body_petite_088`, `hero_body_standard_100`, `hero_body_stout_114`) inherit the unified multi-pitch `teardown_v7_option3` parametric architecture:

| Region | Canonical Pitch | World Ratio | Design Grammar |
| --- | --- | --- | --- |
| **Body & Limbs** | **`3.125 cm`** (`0.03125 m`) | `6.25 cm / 2` | Crisp stylized Teardown voxel proportions: clean `4x4` thighs, `3x3` shins and arms, chunky bilaterally symmetric `4W` boots, tapered `9W` chest/pelvis, subtle warm per-voxel value variation. Zero uncanny anatomical muscle sculpting. |
| **Hands & Neck** | **`1.5625 cm`** (`0.015625 m`) | `6.25 cm / 4` | Articulated C-grip thumb-split hands ready for all 324 weapons (zero Minecraft block hands) plus circular-chamfered neck seamlessly bridging body and head. |
| **Head & Face (Option 3)** | **`1.25 cm`** (`0.0125 m`) | `6.25 cm / 5` | `16x20x17` skull grid occupying the exact Teardown skull envelope (`20 cm x 25 cm x 21.25 cm`), contoured jaw, clean 90-degree nose and chin side profile, vertical-strand hair shading (zero polka-dot noise), and bespoke racial cranial sculpts. |

Small races (`rivervale_lightfoot_halfling` ~1.06 m, `clockwork_rock_gnome` ~1.02 m) and hero stature scales (`0.88x`, `1.14x`) scale the voxel grid isometrically so limb symmetry, boot proportions, and Option-3 `4x3` eye clarity remain razor-sharp at every stature.

## 2. Option-3 Eyes, Expressions & Semantic Materials

1. **Option-B `4x3` Recessed Eyes**:
   - Recessed `1` head voxel behind the facial plane (`zFace - 1`) with solid opaque backing (`zFace - 2`) to guarantee zero bleed-through.
   - Upper lash line on `zFace` (`y = oy + 11`), semantic material `eyelid_skin` (channel `31`).
   - Cornea/iris/pupil/sclera voxels use semantic material `eye_cornea` (channel `30`) with `AO = 0.0` so eyes stay luminous and readable from gameplay camera distance.
   - **Same-Side Upper-Left Specular Catchlight**: BOTH screen-left and screen-right eyes place their specular catchlight at `(ex0 + 1, oy + 10)` (upper-left of each iris). Mirrored cross-eyed glints are strictly forbidden.
   - Supported racial pupil styles: `round`, `vertical_slit` (Tiefling, Dragonborn), `glowing_core` (High Elf, Dawn Aasimar, Astral Bladekin, Sporelight Myconid Kin).
   - **Zero `SphereGeometry` or smooth primitives**: all eye voxels are pure greedy-meshed cubic voxels.
2. **Material Discipline**:
   - **Zero `matte_voxel`** anywhere in any buffer or grid.
   - Canonical semantic channels preserved: `eye_cornea` (`30`), `eyelid_skin` (`31`), `skin_living` (`32`), paired with declared PBR material keys (`fabric`, `silk`, `leather`, `fur`, `forged_metal`, `brass`, `iron`, `scale`, `timber`, `foliage`, `glaze`, `emissive_rune`).
   - Skin/eyelid baked AO is capped softly (`0.11`) while garments use crisp cavity AO (`0.28-0.30`).
3. **Vertical-Strand Hair Shading**:
   - Hair and beard voxels use vertical-strand value modulation (`v7HairStrandColor`) aligned along strand columns, completely eliminating noisy checkerboard / polka-dot speckling.

## 3. Canonical Baseline Stature & 27-Bone + Racial Anchor Rig

- **Human Male Baseline**: `1.714 m` bare (`1.745 m` with hair, `6.86H`).
- **Human Female Baseline**: `1.620 m` bare (`1.651 m` with hair, `6.48H`).
- **Foot Grounding**: Every race and hero exemplar grounds its boot sole strictly at `bounds.min.y === 0` (`feet_bottom_center`, `+Y` up, `+Z` forward).
- **27-Bone Rig Compatibility**:
  - **20 Core Body Bones**: `root`, `pelvis`, `spine`, `chest`, `neck`, `head`, `shoulder.L/R`, `upperArm.L/R`, `forearm.L/R`, `hand.L/R`, `thigh.L/R`, `shin.L/R`, `foot.L/R`.
  - **5 Facial Bones**: `jaw`, `eyelid.L/R`, `brow.L/R` (paired with 17 canonical facial expressions).
  - **2 Cloth/Hem Bones (`skirtBones`)**: `skirt_F`, `skirt_B` (exposed in `bones27` while preserving 25-key `bones` compatibility with `avatar20_face5_v2`).
  - **5 Racial Anchors (`racialAnchors`)**: `ear.L`, `ear.R`, `horn.L`, `horn.R`, `tail`.

## 4. Basic Starter Outfits & Underlayer Base Toggle

Per the 2026-12-29 milestone direction, full 287-garment wardrobe adaptation is deferred while every playable race ships with:
1. **Default `outfitMode: 'starter'`**: One culturally authentic, crisp basic starter outfit (tunic, vest/apron/harness, belt/sash, cuffed boots, shoulder mantle) built cleanly in `3.125 cm` Teardown grammar.
2. **Swap-Ready `outfitMode: 'underlayer'` (aliases `'bare'`, `'base_body'`)**: Clean uncluttered linen under-tunic, fitted under-trousers, and neutral boots with `HEAD`, `NECK`, `HAND_L`, and `HAND_R` 100% uncovered and ready for future modular wardrobe layering.

## 5. All 17 Canonical Playable Races (Measured Statures & Profiles)

| Race ID | Bare / Top (m) | Silhouette & Option-3 Racial Traits | Basic Starter Outfit |
| --- | --- | --- | --- |
| `c2_rc_race_morningstar_human` | `1.714 / 1.745` | Canonical male hero, swept chestnut hair, sapphire eyes | Royal blue Morningstar Crown tunic, gold trim, baldric, cuffed boots |
| `c2_rc_race_steppe_nomad_human` | `1.714 / 1.745` | Athletic male, rear steppe braid w/ turquoise clasp, amber eyes | Terracotta nomad wrap vest, ochre sash, fur collar, tall riding boots |
| `c2_rc_race_astral_high_elf` | `1.767 / 1.796` | Tall slender elf, moon-silver flowing hair, swept pointed ears, luminous cyan-blue eyes | Deep astral-indigo tunic, silver-star trim, shoulder mantle, navy boots |
| `c2_rc_race_wood_elf` | `1.673 / 1.703` | Agile slender scout, auburn ponytail, swept pointed ears, emerald eyes | Forest-moss scout tunic, sage leaf-mantle collar, ranger baldric, woodland boots |
| `c2_rc_race_underdark_drow` | `1.673 / 1.703` | Lithe frame, obsidian-violet skin, bone-silver hair, cuffed pointed ears, ruby-violet eyes | Charcoal-plum scout jerkin, silver-violet trim, neck scarf, stealth boots |
| `c2_rc_race_diplomat_half_elf` | `1.709 / 1.739` | Balanced graceful frame, golden-auburn hair, modest pointed ears, sea-teal eyes | Burgundy-plum envoy tunic, cream-gold sash & shoulder cape, chestnut boots |
| `c2_rc_race_copperanvil_shield_dwarf` | `1.323 / 1.355` | Stout broad chest, copper mane & bronze-clasped braided beard | Slate forge tunic, russet forge-leather apron, rolled sleeves, iron-toed boots |
| `c2_rc_race_deepforge_gold_dwarf` | `1.355 / 1.386` | Stout broad noble frame, dark mane & gold-clasped braided beard | Deep crimson gilded tunic, gold hem & shoulder mantle, iron-toed boots |
| `c2_rc_race_rivervale_lightfoot_halfling` | `1.018 / 1.065` | Compact nimble frame, tousled honey-brown hair, rounded-point ears | Hearth-ochre travel vest over cream shirt, rolled cuffs, moss breeches |
| `c2_rc_race_clockwork_rock_gnome` | `0.983 / 1.041` | Compact tinker frame, rounded-point ears, Option-3 brass forehead goggles (`hideWithHat`-aware) | Cobalt tinker shirt, tan leather utility apron, brass-buckled boots |
| `c2_rc_race_ironthorn_half_orc` | `1.849 / 1.920` | Broad powerful frame, olive-slate skin, sculpted ivory lower tusks, brow scar, topknot | Charcoal warrior tunic, crossed fur-trimmed leather harness, pauldron, iron-toed boots |
| `c2_rc_race_frostspine_goliath` | `2.078 / 2.098` | Towering broad frame, stone-gray skin with dark lithoderm tattoos, shaved crest | Slate tundra hide tunic, chunky snow-pelt frost-fur shoulder wrap, fur-cuffed boots |
| `c2_rc_race_cinder_tiefling` | `1.712 / 1.792` | Agile frame, crimson-ember skin, curved obsidian horns, slit amber eyes, spade-tipped tail | Charcoal-obsidian vest with glowing ember-orange trim, crimson sash |
| `c2_rc_race_dawn_aasimar` | `1.808 / 1.889` | Noble frame, radiant warm skin, sunlit gold hair, glowing golden eyes, dawn halo crest | Ivory dawn tunic, gilded gold mantle & short back cape, cobalt-gold belt |
| `c2_rc_race_ancient_dragonborn` | `1.899 / 1.957` | Tall scaled frame, geometric `1.25 cm` draconic snout, jaw, cheek frills, crest horns & dorsal-ridged tail | Burgundy-iron clan vest, burnished gold trim, leather pauldron, clawed boots |
| `c2_rc_race_astral_bladekin` | `1.767 / 1.832` | Graceful lean martial frame, starlit-slate skin, topknot, glowing cyan brow crystal & eyes | Midnight-teal martial tunic, glowing astral-cyan trim & forearm runes |
| `c2_rc_race_sporelight_myconid_kin` | `1.657 / 1.752` | Organic sylvan frame, pale mycelium stem skin, spotted violet mushroom-cap crown w/ pale gills & ear frills | Woven mossy-sage mycelial collar with glowing chest spores, bark-cloth tunic |

## 6. Hero Calibration Templates (`pack_hero_avatar_exemplars`)

| Asset ID | Scale | Measured Height | Role |
| --- | --- | --- | --- |
| `hero_body_petite_088` | `0.88x` | `1.468 m` | Petite female articulated v7 + Option-3 underlayer calibration rig (27 bones) |
| `hero_body_standard_100` | `1.00x` | `1.745 m` | Standard male articulated v7 + Option-3 starter adventurer rig (27 bones) |
| `hero_body_stout_114` | `1.14x` | `1.971 m` | Stout towering articulated v7 + Option-3 vanguard starter rig (27 bones) |
