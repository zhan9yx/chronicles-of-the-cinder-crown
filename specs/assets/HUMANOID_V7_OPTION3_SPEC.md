# Humanoid v7 Teardown 3.125 cm Body + Option-3 Hybrid 1.25 cm Head Specification (`HUMANOID_V7_OPTION3_SPEC.md`)

> Status: **FROZEN CANONICAL STANDARD (V7 Hybrid Final Style System)** (User-approved 2026-12-29)
> Style ID: `teardown_v7_option3`
> Companion Machine Contract: [`data/asset_standards/humanoids.v1.json`](../../data/asset_standards/humanoids.v1.json)
> Core Modules:
> - [`src/avatar/HumanoidBodyCage.js`](../../src/avatar/HumanoidBodyCage.js)
> - [`src/avatar/AppearanceComponents.js`](../../src/avatar/AppearanceComponents.js)
> - [`src/avatar/AppearancePalette.js`](../../src/avatar/AppearancePalette.js)
> - [`src/avatar/raceFacialExpressionData.js`](../../src/avatar/raceFacialExpressionData.js)
> - [`src/avatar/RaceAppearanceAdapter.js`](../../src/avatar/RaceAppearanceAdapter.js)
> - [`src/engine/hybrid/FacialExpressionLayer3D.js`](../../src/engine/hybrid/FacialExpressionLayer3D.js)
> - [`src/content/packs/races_classes/modular_parts/v7_race_presets.js`](../../src/content/packs/races_classes/modular_parts/v7_race_presets.js)
> - [`src/content/packs/races_classes/modular_parts/_modular_race_runtime.js`](../../src/content/packs/races_classes/modular_parts/_modular_race_runtime.js)

## 1. Multi-Pitch Voxel Architecture (Locked)

All 17 canonical playable races in `pack_c2_races_classes_builds`, all 3 hero body templates in `pack_hero_avatar_exemplars` (`hero_body_petite_088`, `hero_body_standard_100`, `hero_body_stout_114`), and all orthogonal World NPCs inherit the unified multi-pitch `teardown_v7_option3` parametric architecture:

| Region | Canonical Pitch | World Ratio | Design Grammar |
| --- | --- | --- | --- |
| **Body & Limbs** | **`3.125 cm`** (`0.03125 m`) | `6.25 cm / 2` | Crisp stylized Teardown voxel proportions: clean `4x4` thighs, `3x3` shins and arms, chunky bilaterally symmetric `4W` boots, tapered `9W` chest/pelvis, subtle warm per-voxel value variation. Zero uncanny anatomical muscle sculpting. |
| **Hands & Neck** | **`1.5625 cm`** (`0.015625 m`) | `6.25 cm / 4` | Articulated C-grip thumb-split hands ready for all 324 weapons (zero Minecraft block hands) plus circular-chamfered neck seamlessly bridging body and head. |
| **Head & Face (V7 Hybrid Option 3)** | **`1.25 cm`** (`0.0125 m`) | `6.25 cm / 5` | Spacious **`34x38x34`** modular head canvas (`CX = 17.0`, `Y_BASE = 8`, `Z_BACK = 11`, `Z_FACE = 26`, `HEAD_PIVOT = [17.0, 8.5, 18.2]`) housing an exact `16x20` skull envelope (`25.0 cm` tall), Option-B curved occiput & stereoscopic 90-degree front profile, clean non-speckly macro skin shading, sealed orbital temple walls (`x = 10, 23`), and Option-A fuller-volume sculpted hair. |

Small races (`rivervale_lightfoot_halfling` ~1.06 m, `clockwork_rock_gnome` ~1.02 m) and hero stature scales (`0.88x`, `1.14x`) scale the voxel grid isometrically so limb symmetry, boot proportions, and Option-3 eye clarity remain razor-sharp at every stature.

## 2. V7 Hybrid Final Style System (Option-A Hair & Expressions + Option-B Sculpted Face & Profile + Orthogonal Eyes)

### 2.1 Option-B Sculpted Face Shapes (8), Clean Skin Shading, Harmonized Brows (12) & Noses (10)
1. **8 Sculpted Option-B Face Shapes** (`OPTION3_FACE_SHAPES_8`):
   - `oval_balanced`, `angular_heroic`, `soft_round`, `noble_slender`, `square_sturdy`, `heart_delicate`, `elven_tapered` (`elvenEars: true`), `broad_jaw`.
   - Curved occiput, tapered nape, stereoscopic 90-degree front profile (curved forehead, subtle brow ridge per shape/gender, lip plane, mentolabial chin tuck, crisp chin step), solid sealed orbital temple walls (`x = 10, 23` at `ly = 7..12, z = Z_FACE - 2..Z_FACE - 1` so eyeballs never peek out in 90-degree side profile), and sculpted tucked human or swept pointed elven ears.
2. **Clean Non-Speckly Macro Skin Shading**:
   - Strictly forbids per-voxel `hash3` noise or blocky cheek shade boxes on `skin_living`.
   - Uses smoothstepped macro anatomical shading only (gentle chin under-shadow at `ly <= 1`, continuous lateral temple/jaw wrap, subtle malar cheekbone & forehead warm lift, soft mentolabial tuck).
3. **12 Hair-Luminance-Harmonized Eyebrows** (`OPTION3_EYEBROWS_12`):
   - `pixel_dash`, `thin_arch`, `soft_straight`, `sword_angled`, `thick_bushy`, `stern_low`, `high_gentle`, `feathered_curve`, `short_compact`, `faint_minimal`, `split_scar`, `expressive_curved`.
   - Derived from `deriveHarmonizedFacialColors(skinHex, hairBaseHex)` in `src/avatar/AppearancePalette.js` so blonde, ginger, silver, white, brown, and dark hair always yield natural harmonized brows and lashes (zero harsh pitch-black caterpillar bars).
   - Enforces strict horizontal continuity (`|dy| <= 1`), including a sleek continuous diagonal right-brow lift on `smirk`.
4. **10 Option-B Sculpted Noses** (`OPTION3_NOSES_10`):
   - `pixel_none_minimal`, `pixel_dot`, `button_upturned`, `straight_classic` (default), `aquiline_ridged`, `broad_sturdy`, `long_refined`, `short_soft`, `noble_sharp`, `curved_hook`.

### 2.2 Option-A Fuller-Volume Sculpted Hairstyles (24) & Sculpted Beards (8)
1. **24 Option-A Sculpted Hairstyles** (`OPTION3_HAIRSTYLES_24` / `OPTION3_HAIRSTYLES`):
   - `short_crop`, `tousled_bangs`, `slick_back`, `side_swept`, `high_ponytail`, `twin_tails`, `braided_crown`, `long_straight`, `wavy_shoulder`, `bob_cut`, `raider_mohawk`, `wild_mane`, `elven_cascades`, `dwarven_double_braid`, `samurai_topknot`, `half_up_ribbon`, `textured_coils`, `noble_curls`, `ranger_shag`, `clean_shaved`, `low_side_braid`, `double_buns`, `undercut_quiff`, `curtain_wolf`.
   - **Option-A Macro Ribbon & Halo Shading**: smooth 3-4 voxel lock ribbons + glossy curved crown sheen ribbon + cool lower nape depth + warm top lift, zero polka-dot noise, followed by isolated-nub smoothing (`opt3SmoothHairNubs`) and soft forehead bang cast shadow (`opt3ApplyBangCastShadow`).
   - **Mandatory Fuller Lateral / Side Volume**: domed cap lateral `widthPad` sits in **`1.9-2.65`** with outward-flared temple volume and layered cheek-framing side locks on every non-shaved, non-mohawk hairstyle so 0-degree Front view looks airy, balanced, and never skin-tight.
   - Amplified distinct silhouettes across Front, 3/4, and Rear views using superellipsoids, lock splines, `silk` ribbons, and `brass` pins/clasps/circlets.
2. **8 Upgraded Sculpted Beards** (`OPTION3_BEARDS_8`):
   - `none`, `light_stubble`, `trimmed_goatee`, `short_full`, `ranger_beard`, `dwarven_twin_braid`, `imperial_mustache`, `sage_long`.
   - Sculpted on the `34x38x34` canvas with Option-A lock shading, brass clasps, and a clear mouth window (`x = 15..18, y = Y_BASE + 3`).

### 2.3 Orthogonal 16 Eye Styles (100% Decoupled from 16 Iris Colors) & 10 Orthogonal Mouths
1. **16 Orthogonal Eye Styles** (`OPTION3_EYE_STYLES_16`), grouped by `styleGroup`:
   - **`pixel` (5)**: `pixel_dot_2x2`, `pixel_tall_1x2`, `pixel_narrow_3x1`, `pixel_soft_3x2`, `pixel_cheer_arc`.
   - **`narrow` (4)**: `narrow_blade_4x1`, `fox_slanted_4x2`, `stoic_heavy_4x2`, `weary_calm_4x2`.
   - **`balanced` (3)**: `standard_almond_4x2` (**DEFAULT**), `noble_refined_4x2`, `warm_gentle_4x2`.
   - **`rpg_exotic` (4)**: `rpg_luminous_4x3`, `round_bright_4x3`, `vertical_slit_4x3`, `arcane_glow_4x3`.
   - Every eye style is **100% decoupled** from all 16 iris colors (`OPTION3_IRIS_COLORS_16`), recesses `1` voxel (`Z_FACE - 1`) with solid opaque backing (`Z_FACE - 2`), uses `eye_cornea` (or `emissive_rune` for `arcane_glow_4x3`), forbids `SphereGeometry`, and uses **same-side upper-left specular catchlight** wherever catchlight appears (mirrored cross-eyed glints forbidden).
2. **10 Orthogonal Mouths** (`OPTION3_MOUTHS_10`):
   - `pixel_line`, `pixel_tiny`, `natural_thin` (default), `full_sculpted`, `gentle_smile`, `stoic_flat`, `smirk_corner`, `tusked_fierce`, `heart_cupid`, `wide_warm`.
   - 100% decoupled from all 12 lip colors (`OPTION3_LIP_COLORS_12`).

### 2.4 High-Contrast Option-A 12 Expressions & Creature-Style Skin-Eyelid Shutter Blink
1. **12 High-Contrast Expressions** (`OPTION3_EXPRESSION_IDS_12`):
   - `neutral`, `happy`, `laugh`, `angry`, `determined`, `surprised`, `sad`, `smirk`, `fear`, `sleepy`, `talking`, `blink_closed`.
2. **Mandatory Live Blink vs Resting Closed-Eye Rule**:
   - **Live Active Blink (`blinkProgress > 0` / `blinkMode: 'creature_shutter'`)**: Real creature-style skin-toned `eyelid_skin` shutter (`skinHex` + soft `shutterLidCrease`) progressively descends from top (+ gentle lower lid lift at stage 2+), cleanly occluding catchlight at `blinkProgress >= 0.25` (stage 1) and achieving 100% skin-toned flush closure (`0` iris leak) at `blinkProgress >= 0.85` (stage 3) with **zero thick dark horizontal bar**. Works seamlessly across all 16 eye styles (widths `1..4`, heights `1..3`).
   - **Resting Closed-Eye Expression (`expressionId === 'blink_closed'` with `blinkProgress === 0` / `blinkMode: 'closed_expression'`)**: Uses Option A's soft curved downward lash crescent (`u u`) on skin-toned `eyelid_skin`, gracefully adapted to widths `1..4`.

### 2.5 Material Discipline
- **Zero `matte_voxel`** anywhere in `OPTION3_MAT_KEYS` or any buffer/grid.
- Canonical Option-3 keys: `['fabric', 'silk', 'leather', 'hair_strand', 'forged_metal', 'brass', 'eye_cornea', 'eyelid_skin', 'skin_living', 'fur', 'emissive_rune']`.
- Canonical semantic channels preserved: `eye_cornea` (`30`), `eyelid_skin` (`31`), `skin_living` (`32`).

## 3. Orthogonal World NPC Combinatorial Generator Contract

`src/avatar/RaceAppearanceAdapter.js` exports `generateDeterministicNpcOption3Spec(seedOrNpcId, opts)` and `generateDeterministicNpcOption3Crowd(count, baseSeed, opts)`:
- Deterministically samples across all orthogonal axes (`8 face shapes x 24 hairstyles x 16 eye styles x 16 iris colors x 12 eyebrows x 10 noses x 10 mouths x 12 lip colors x 8 beards x 16 hair colors x race-matched skin tones`) using race, gender, and culture weighting.
- Guarantees rich stylistic diversity across all four eye style groups (`pixel`, `narrow`, `balanced`, `rpg_exotic`) and crowd anti-clone deduplication (`uniqueComboCount === count` for normal world crowds).

## 4. Canonical Baseline Stature & 27-Bone + Racial Anchor Rig

- **Human Male Baseline**: `1.714 m` bare (`1.745 m` with hair, `6.86H`).
- **Human Female Baseline**: `1.620 m` bare (`1.651 m` with hair, `6.48H`).
- **Foot Grounding**: Every race and hero exemplar grounds its boot sole strictly at `bounds.min.y === 0` (`feet_bottom_center`, `+Y` up, `+Z` forward).
- **27-Bone Rig Compatibility**:
  - **20 Core Body Bones**: `root`, `pelvis`, `spine`, `chest`, `neck`, `head`, `shoulder.L/R`, `upperArm.L/R`, `forearm.L/R`, `hand.L/R`, `thigh.L/R`, `shin.L/R`, `foot.L/R`.
  - **5 Facial Bones**: `jaw`, `eyelid.L/R`, `brow.L/R`.
  - **2 Cloth/Hem Bones (`skirtBones`)**: `skirt_F`, `skirt_B` (exposed in `bones27` while preserving 25-key `bones` compatibility with `avatar20_face5_v2`).
  - **5 Racial Anchors (`racialAnchors`)**: `ear.L`, `ear.R`, `horn.L`, `horn.R`, `tail`.

## 5. Basic Starter Outfits & Underlayer Base Toggle

Every playable race ships with:
1. **Default `outfitMode: 'starter'`**: One culturally authentic, crisp basic starter outfit built cleanly in `3.125 cm` Teardown grammar.
2. **Swap-Ready `outfitMode: 'underlayer'` (aliases `'bare'`, `'base_body'`)**: Clean uncluttered linen under-tunic, fitted under-trousers, and neutral boots with `HEAD`, `NECK`, `HAND_L`, and `HAND_R` 100% uncovered.

## 6. All 17 Canonical Playable Races (Measured Statures & Profiles)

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

## 7. Hero Calibration Templates (`pack_hero_avatar_exemplars`)

| Asset ID | Scale | Measured Height | Role |
| --- | --- | --- | --- |
| `hero_body_petite_088` | `0.88x` | `1.468 m` | Petite female articulated v7 + Option-3 underlayer calibration rig (27 bones) |
| `hero_body_standard_100` | `1.00x` | `1.745 m` | Standard male articulated v7 + Option-3 starter adventurer rig (27 bones) |
| `hero_body_stout_114` | `1.14x` | `1.971 m` | Stout towering articulated v7 + Option-3 vanguard starter rig (27 bones) |
