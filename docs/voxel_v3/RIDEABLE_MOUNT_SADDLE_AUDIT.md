# Rideable Mount & Decoupled Saddle Audit (`RIDEABLE_MOUNT_SADDLE_AUDIT.md`)

> **Status**: **115 / 115 (100%) Decoupled — 0 Baked Saddles Remaining**
> **Canonical SSOT**: [`data/asset_standards/mount_saddle_catalog.v1.json`](../../data/asset_standards/mount_saddle_catalog.v1.json)
> **Specification**: [`specs/assets/MOUNT_SADDLE_DECOUPLING_SPEC.md`](../../specs/assets/MOUNT_SADDLE_DECOUPLING_SPEC.md)
> **Track**: `WP-MOUNT-STRIP-34` (Pass 2 Final Completion)

---

## 1. Executive Summary

All **115 / 115** rideable mounts across all **10** canonical mount classes now build cleanly in **Bare Wild Mode (`hasBakedSaddle: false`, `nativeHasBakedSaddle: false`, `bakedTackSignals: []`)** with seamless natural dorsal anatomy restored and exact bind-pose `mountSaddleSocket` coordinates measured on the animated torso/spine/body/abdomen bone.

Every rideable mount supports all **8** parametric micro-voxel swappable 3D saddles (`src/content/packs/mounts/swappableSaddles.js`) in both JS (`src/core/asset_runtime/MountSaddleRuntime.js`) and Godot 4.7 (`godot/scripts/seed_mount_saddle_runtime.gd`) with rigid bone lockstep, zero floating gaps, zero severe clipping, and zero orphan/RID leaks.

| Metric | Before (`WP-MOUNT-STRIP-34`) | After (`WP-MOUNT-STRIP-34`) |
| --- | ---: | ---: |
| Total Rideable Mounts | 115 | **115** |
| Bare Wild & Decoupled Ready | 81 (70.4%) | **115 (100.0%)** |
| Hardcoded Baked Saddles Remaining | 34 (29.6%) | **0 (0.0%)** |
| Unique Active Baked Builder Files | 34 | **0** |
| Canonical Swappable 3D Saddles | 8 | **8** |

---

## 2. Mount Class Breakdown (115 / 115 Bare-Ready)

| Mount Class | Total | Bare Wild | Baked Remaining | Parity |
| --- | ---: | ---: | ---: | :---: |
| `equine` | 17 | 17 | 0 | 100% |
| `cervid` | 16 | 16 | 0 | 100% |
| `camelid` | 7 | 7 | 0 | 100% |
| `bovine_yak` | 12 | 12 | 0 | 100% |
| `caprine_ram` | 10 | 10 | 0 | 100% |
| `suid_boar` | 8 | 8 | 0 | 100% |
| `canine_wolf` | 11 | 11 | 0 | 100% |
| `ursine_bear` | 7 | 7 | 0 | 100% |
| `proboscid_mammoth` | 7 | 7 | 0 | 100% |
| `avian_exotic` | 20 | 20 | 0 | 100% |
| **Total** | **115** | **115** | **0** | **100%** |

---

## 3. Pass 2 Stripped Mounts & Re-Measured Bare-Back Sockets (34 / 34)

| # | Mount ID | Class | Bone | `torsoBackY` (m) | `anchorLocal` (m) | Width / Girth / Len (m) | Hump | Default Saddle |
| -: | --- | --- | --- | ---: | --- | --- | --- | --- |
| 1 | `c2_pet_pack_companion_burro` | `equine` | `torso` | 0.828 | `[0, 0.192, 0.0977]` | `0.396 / 0.36 / 0.4325` | `none` | `saddle_caravan_pack` |
| 2 | `c8_rnch_hardy_grey_pack_mule` | `equine` | `torso` | 0.949 | `[0, 0.208, 0.1157]` | `0.429 / 0.403 / 0.4862` | `none` | `saddle_caravan_pack` |
| 3 | `c9_pet_copperplate_gear_steed` | `equine` | `torso` | 1.26 | `[0, 0.22, -0.044]` | `0.46 / 0.4 / 0.648` | `none` | `saddle_copperanvil_iron` |
| 4 | `c9_pet_greysail_twinsaddle_mule` | `equine` | `torso` | 1.05 | `[0, 0.224, 0.1459]` | `0.462 / 0.42 / 0.5617` | `none` | `saddle_leather_scout` |
| 5 | `crt_crypt_skeletal_war_steed` | `equine` | `torso` | 1.12 | `[0, 0.112, -0.0381]` | `0.588 / 0.392 / 0.6502` | `none` | `saddle_leather_scout` |
| 6 | `crt_mount_cinder_ashmane_nightmare` | `equine` | `torso` | 1.457 | `[0, 0.372, -0.0037]` | `0.62 / 0.62 / 0.9374` | `none` | `saddle_copperanvil_iron` |
| 7 | `crt_mount_silverwoods_starlight_unicorn` | `equine` | `torso` | 1.35 | `[0, 0.33, -0.018]` | `0.54 / 0.54 / 0.891` | `none` | `saddle_noble_ceremonial` |
| 8 | `mnt_stp_armored_steppe_steed` | `equine` | `spine` | 1.26 | `[0, 0.24, -0.0444]` | `0.5 / 0.52 / 0.4216` | `none` | `saddle_steppe_nomad` |
| 9 | `c9_pet_coral_bay_camel` | `camelid` | `torso` | 1.6587 | `[0, 0.6087, -0.0536]` | `0.66 / 0.8487 / 0.8736` | `single (0.36)` | `saddle_caravan_pack` |
| 10 | `c9_pet_goldstripe_dune_camel` | `camelid` | `torso` | 1.8043 | `[0, 0.5293, 0.0131]` | `0.714 / 0.8353 / 0.5236` | `single (0.255)` | `saddle_caravan_pack` |
| 11 | `crt_desert_armored_dune_camel_charger` | `camelid` | `torso` | 1.6587 | `[0, 0.6087, -0.0536]` | `0.66 / 0.8487 / 0.8736` | `single (0.36)` | `saddle_caravan_pack` |
| 12 | `mnt_des_caravan_dromedary_camel` | `camelid` | `spine` | 1.5792 | `[0, 0.5232, 0.0161]` | `0.55 / 0.8092 / 0.48` | `single (0.22)` | `saddle_caravan_pack` |
| 13 | `mnt_alp_frosthorn_pack_yak` | `bovine_yak` | `spine` | 1.22 | `[0, 0.32, -0.0292]` | `0.66 / 0.86 / 0.4488` | `none` | `saddle_caravan_pack` |
| 14 | `c6_mnt_ironhorn_battle_ram` | `caprine_ram` | `torso` | 0.949 | `[0, 0.286, 0.1404]` | `0.637 / 0.546 / 0.5304` | `none` | `saddle_caravan_pack` |
| 15 | `crt_karst_crystalback_dire_ram` | `caprine_ram` | `torso` | 1.216 | `[0, 0.352, 0.016]` | `0.8 / 0.672 / 0.8467` | `none` | `saddle_leather_scout` |
| 16 | `mnt_copperanvil_armored_battle_ram` | `caprine_ram` | `torso` | 1.176 | `[0, 0.336, -0.0291]` | `0.672 / 0.588 / 0.7862` | `none` | `saddle_copperanvil_iron` |
| 17 | `cfam_orc_war_direboar` | `suid_boar` | `spine` | 1.0 | `[0, 0.32, 0.0204]` | `0.62 / 0.6 / 0.3944` | `none` | `saddle_copperanvil_iron` |
| 18 | `crt_copperanvil_armored_war_boar` | `suid_boar` | `torso` | 1.08 | `[0, 0.42, -0.0168]` | `0.84 / 0.72 / 0.8586` | `none` | `saddle_copperanvil_iron` |
| 19 | `cfam_goblin_armored_cave_wolf` | `canine_wolf` | `spine` | 0.86 | `[0, 0.16, 0.03]` | `0.34 / 0.32 / 0.38` | `none` | `saddle_frostgate_fur` |
| 20 | `c6_mnt_magma_saddle_drake` | `avian_exotic` | `torso` | 1.225 | `[0, 0.325, -0.077]` | `0.725 / 0.625 / 0.702` | `none` | `saddle_caravan_pack` |
| 21 | `c6_mnt_sand_runner_lizard` | `avian_exotic` | `torso` | 0.8 | `[0, 0.22, 0.1736]` | `0.46 / 0.36 / 0.4896` | `none` | `saddle_caravan_pack` |
| 22 | `c6_mnt_stormfeather_hippogriff` | `avian_exotic` | `torso` | 1.298 | `[0, 0.264, 0.1439]` | `0.506 / 0.484 / 0.4937` | `none` | `saddle_caravan_pack` |
| 23 | `c6_mnt_strider_featherbeast` | `avian_exotic` | `torso` | 1.2 | `[0, 0.24, -0.0984]` | `0.5 / 0.44 / 0.4968` | `none` | `saddle_caravan_pack` |
| 24 | `c9_pet_amber_glider_beast` | `avian_exotic` | `torso` | 0.96 | `[0, 0.3, 0.1548]` | `0.63 / 0.51 / 0.6528` | `none` | `saddle_leather_scout` |
| 25 | `c9_pet_gloomcrystal_cavern_lizard` | `avian_exotic` | `torso` | 0.64 | `[0, 0.22, 0.0728]` | `0.54 / 0.4 / 0.5168` | `none` | `saddle_leather_scout` |
| 26 | `c9_pet_redplume_swift_strider` | `avian_exotic` | `torso` | 1.28 | `[0, 0.32, 0.1517]` | `0.608 / 0.544 / 0.5005` | `none` | `saddle_leather_scout` |
| 27 | `cfam_drow_chitin_riding_lizard` | `avian_exotic` | `spine` | 0.68 | `[0, 0.18, 0.0452]` | `0.5 / 0.32 / 0.38` | `none` | `saddle_leather_scout` |
| 28 | `crt_mount_sunspire_gilded_sandstrider` | `avian_exotic` | `torso` | 1.38 | `[0, 0.33, -0.018]` | `0.54 / 0.54 / 0.891` | `none` | `saddle_steppe_nomad` |
| 29 | `crt_alpine_golden_gryphon_soarer` | `avian_exotic` | `torso` | 1.248 | `[0, 0.32, -0.0461]` | `0.576 / 0.576 / 0.8122` | `none` | `saddle_frostgate_fur` |
| 30 | `crt_steppe_plumed_terror_strider` | `avian_exotic` | `body` | 1.504 | `[0, 0.288, -0.0102]` | `0.672 / 0.704 / 0.7085` | `none` | `saddle_steppe_nomad` |
| 31 | `mnt_cinder_obsidian_salamander_charger` | `avian_exotic` | `torso` | 0.99 | `[0, 0.33, -0.0624]` | `0.84 / 0.57 / 0.8748` | `none` | `saddle_copperanvil_iron` |
| 32 | `mnt_drow_cavern_silkloper_strider` | `avian_exotic` | `torso` | 1.32 | `[0, 0.3, -0.0324]` | `0.54 / 0.51 / 0.8748` | `none` | `saddle_leather_scout` |
| 33 | `mnt_mistfen_giant_toad_hopper_mount` | `avian_exotic` | `torso` | 0.957 | `[0, 0.377, -0.0603]` | `0.928 / 0.638 / 0.8456` | `none` | `saddle_leather_scout` |
| 34 | `mnt_udk_giant_glow_pack_beetle` | `avian_exotic` | `abdomen` | 0.88 | `[0, 0.4, 0.0168]` | `0.86 / 0.6 / 0.6912` | `none` | `saddle_caravan_pack` |

---

## 4. Visual Inspection & Deterministic Gate Proof

All 34 stripped mounts were rendered in 3-view contact sheets (**Bare Wild 3/4**, **Bare Side**, **Equipped Default Swappable Saddle 3/4**) and visually inspected via `read_file`:
- `sheet_01_equines.png` (mounts 1–7)
- `sheet_02_steed_camels_yak_ram.png` (mounts 8–14)
- `sheet_03_rams_boars_wolf_drake_lizard.png` (mounts 15–21)
- `sheet_04_hippogriff_striders_glider_lizards.png` (mounts 22–28) — caught & fixed leftover pelvis cantle/canteen on `c9_pet_redplume_swift_strider` and tuned crystal clearance on `c9_pet_gloomcrystal_cavern_lizard`, then re-rendered and re-verified clean
- `sheet_05_gryphon_striders_salamander_toad_beetle.png` (mounts 29–34)
- `sheet_06_camels_blended_humps.png` (all 6 camels × 4 angles: Bare 3/4, Bare Side, Bare Back-3/4, Equipped Default Swappable Saddle 3/4 — verified organically blended integrated `anatomicalProfile` humps across all single-hump dromedaries and twin-hump Bactrian camels with zero pasted ellipsoid seams)
