# Humanoid Action Taxonomy and Motion V2 Architecture

Authoritative subsystem guide for player and NPC skeletal actions, Motion V2 layering, anatomical joint limits, and the Wave 10G-2 pose-overlay layer for cultural instruments, artisan tools, and off-hand shields/grimoires.

## 1. Canonical 68-Action Humanoid Taxonomy

`HUMANOID_ACTION_IDS` in `rust/seed_core/src/action_vocab.rs` defines the 68 canonical humanoid actions (zero `Additive` leaks), paired with `HumanoidActionCategory`, `HumanoidHandRequirement`, `HumanoidFacialExpression` (14 tokens), and `HeadLookMode` (7 policies):

| Category | Count | Representative Action IDs |
| --- | --- | --- |
| Traversal | 15 | `idle`, `walk`, `jog`, `run`, `sprint`, `backstep`, `crouch`, `crouch_walk`, `jump`, `fall`, `land`, `climb`, `swim`, `mount_ride`, `dodge` |
| Combat and Recovery | 18 | `weapon_draw`, `weapon_sheathe`, `combo_slash_1`, `combo_slash_2`, `combo_slash_3`, `heavy_cleave`, `shield_block`, `parry`, `bow_draw`, `bow_release`, `cast_channel`, `dual_flurry`, `potion_drink`, `hit_react`, `stagger`, `knockdown`, `get_up`, `death` |
| Everyday Life and Craft | 21 | `sit_chair`, `sit_ground`, `eat_seated`, `drink_mug`, `read_book`, `sleep_bed`, `lean_wall`, `smith_hammer`, `cook_stir`, `chop_wood`, `mine_pickaxe`, `fish_cast`, `harvest_gather`, `sweep_broom`, `carry_crate`, `inspect_clue`, `pick_lock`, `play_lute`, `open_chest`, `pour_bucket`, `pull_lever` |
| Social and Emotes | 14 | `wave_greet`, `bow_courtesy`, `salute_guard`, `talk_gesture`, `talk_emphatic`, `laugh_hearty`, `nod_agree`, `shake_head`, `point_direction`, `beckon_follow`, `cheer_celebrate`, `shrug`, `cower_rain`, `warm_hands_fire` |

In Godot, `AvatarRig.list_all_actions()` (`godot/scripts/avatar_rig.gd`) covers all 68 canonical actions plus legacy aliases (`raise_arms`, `sword_swing`, `guard`, `cast`, `hit_flinch`, `eat`/`drink` compatibility). Deterministic NPC action selection runs through `rust/seed_core/src/daily_jobs.rs` and `godot/scripts/npc_population/npc_schedule.gd`, feeding pooled rigs in `godot/scripts/npc_population/npc_rig_pool.gd`.

## 2. Motion V2 Pipeline and Data Sources

```text
data/motion_library/v2/{combat_sets,joint_aliases,layer_masks}.json
  -> scripts/export/compile-motion-program.mjs
  -> public/data/motion_library/motion_program.v2.json   (SHA-256 mirror)
  -> godot/data/motion_library/motion_program.v2.json    (SHA-256 mirror)
```

Key Motion V2 contracts:
- `data/motion_library/v2/combat_sets.json`: 14 combat sets (`unarmed`, `1h_sword`, `sword_shield`, `2h_greatsword`, `2h_hammer`, `polearm_spear`, `1h_axe`, `dagger_dual`, `bow_ranged`, `magic_staff`, `staff_melee`, `magic_wand`, `magic_hands`, `hybrid_spellsword`) and 6 body scale profiles (`petite`, `standard`, `stout`, `goblin`, `orc`, `skeleton`).
- `data/motion_library/v2/joint_aliases.json`: 20 canonical body bones (`CANONICAL_BONES`), 5 disjoint facial bones (`jaw`, `eyelid.L`, `eyelid.R`, `brow.L`, `brow.R`), and 9 standard sockets (`grip.L/R`, `belt.L/R`, `back.high/low`, `cape.root`, `head.crown/face`).
- `data/motion_library/v2/layer_masks.json`: 10-stage pose commit order from immutable bind pose (Stage 1) through locomotion/posture/combat/additive/IK+ROM solve (Stages 2-6), FK revalidation (Stage 7), isolated Stage 8 facial writes, single atomic Stage 9 skeleton commit, and Stage 10 cloth/weapon follow.
- Runtime consumers: `rust/seed_core/src/motion_v2/solver.rs`, `rust/seed_core/src/motion_v2/combat.rs`, `rust/seed_core/src/motion_v2/gait.rs`, `rust/seed_core/src/motion_v2/posture.rs`, `rust/seed_gdext/src/character_motion_node.rs`, `godot/scripts/skeleton_pose.gd`, and `godot/scripts/motion_frame_applier.gd`.
- V2 creature/action vocabulary parity is gated by `src/core/creature_motion/MotionProgramRuntime.js` and `src/core/creature_motion/CreatureVocabulary.js` (44/44 migrated actions in `scripts/engineering/check-repo-ssot-governance.mjs`).

Never hand-edit compiled `motion_program.v2.json` files or break byte parity between `data/` and `godot/data/` / `public/data/`.

## 3. Tool, Instrument, and Off-Hand Overlay Layer (Wave 10G-2)

Two strictly mirrored, pure pose-overlay modules drive 13 distinct skeletal clips across the 18 Wave 6F-3, 8A-2, and 10B-3 items without modifying lower-body bones or protected pivots:
- JS Preview / WebGL2 Gallery: `src/motion/ArtisanInstrumentOffhandMotion.js` (zero `three` imports).
- Godot Runtime Solver: `godot/scripts/motion/npc_tool_instrument_motion.gd` (`NpcToolInstrumentMotion`, pure static `RefCounted`, zero `ParticleProcessMaterial`, zero static `Seed*Node` annotations).

Both evaluate identical Fourier-2 periodic curves (`base + sin1*sin(theta) + cos1*cos(theta) + sin2*sin(2*theta)`) across the 10 overlay bone keys (`shoulder_l/r`, `upper_arm_l/r`, `forearm_l/r`, `hand_l/r`, `torso`, `head`), mapped cleanly to `AvatarRig` bones (`shoulder.L/R`, `upperArm.L/R`, `forearm.L/R`, `hand.L/R`, `chest`, `head`) via `apply_to_avatar_rig`. Lower-body bones (`pelvis`, `thigh.L/R`, `shin.L/R`, `foot.L/R`) stay untouched with zero pelvis offset for foot-planted stability.

| Clip ID | Base Action | Handedness / Socket | Bound Item IDs |
| --- | --- | --- | --- |
| `lute_strum` | `play_lute` | `two_handed` (`grip.L+grip.R`) | `ins_des_oasis_carved_oud` |
| `harp_pluck` | `play_lute` | `two_handed` (`grip.L+grip.R`) | `ins_elv_silverwoods_star_lyre`, `ins_udk_myconid_chime_kalimba` |
| `warhorn_blow` | `play_lute` | `one_right` (`grip.R`) | `ins_alp_frostgate_curved_bugle`, `ins_dwf_copperanvil_brass_hunt_horn` |
| `drum_beat` | `play_lute` | `one_right` (`grip.R`) | `ins_stp_nomad_frame_tambourine` |
| `smith_hammer_strike` | `smith_hammer` | `one_right` (`grip.R`) | `tl_dwf_copperanvil_runic_tongs` |
| `alchemist_stir` | `cook_stir` | `one_right` (`grip.R`) | `tl_mir_mistfen_herbal_sickle` |
| `woodcutter_chop` | `chop_wood` | `two_handed` (`grip.L+grip.R`) | `tl_for_emerald_lumber_felling_axe` |
| `miner_swing` | `mine_pickaxe` | `two_handed` (`grip.L+grip.R`) | `tl_udk_deepwell_crystal_pickaxe` |
| `scholar_write` | `read_book` | `one_right` (`grip.R`) | `tl_ast_scholar_brass_dividers` |
| `cook_ladle` | `cook_stir` | `one_right` (`grip.R`) | `tl_tvn_master_cook_copper_ladle` |
| `shield_guard_brace` | `shield_block` | `one_left` (`grip.L`) | `shd_copperanvil_riveted_tower_bulwark`, `shd_silverwoods_living_oak_kite_shield` |
| `shield_parry_bash` | `parry` | `one_left` (`grip.L`) | `shd_morningstar_suncrest_heater_shield`, `shd_blacksail_studded_buckler_and_hook`, `shd_drow_chitin_crescent_targe` |
| `grimoire_astral_channel` | `cast_channel` | `one_left` (`grip.L`) | `shd_scholar_chained_astral_grimoire` |

Source specs live in `src/content/packs/weapons_tools/cultural_bard_instruments/specs.js`, `src/content/packs/weapons_tools/artisan_guild_tools/specs.js`, and `src/content/packs/weapons_tools/regional_shields_and_offhands/specs.js`, paired with `godot/scripts/npc_appearance_presenter.gd` (`CULTURAL_BARD_INSTRUMENTS`, `ARTISAN_GUILD_TOOLS`, `PROFESSION_ARMORY_WEAPONS`). In `godot/data/armory_v1.json` (252 entries), all 6 `ins_*` and 6 `tl_*` IDs are registered; the 6 `shd_*` specs await armory export ingestion.

## 4. Coordinate System and Anatomical Joint Limits

All humanoid motion uses right-handed `+Y` up, `+Z` forward, `+X` right (`-X` left), radians, and intrinsic XYZ Euler converted to canonical unit quaternion `[x, y, z, w]` (`w >= 0`). Limits match `rust/seed_core/src/motion_v2/combat.rs` and `godot/scripts/avatar_rig.gd`:

| Overlay Bone | AvatarRig Bone | `rx` (rad) | `ry` (rad) | `rz` (rad) | Invariant |
| --- | --- | --- | --- | --- | --- |
| `torso` | `chest` | `[-0.65, 0.75]` | `[-1.05, 1.05]` | `[-0.50, 0.50]` | Upright range |
| `head` | `head` | `[-0.70, 0.70]` | `[-1.10, 1.10]` | `[-0.45, 0.45]` | Look-at bounds |
| `shoulder_l/r` | `shoulder.L/R` | `[-0.65, 0.65]` | `[-0.65, 0.65]` | `[-0.65, 0.65]` | Protected rest pivot |
| `upper_arm_l/r` | `upperArm.L/R` | `[-2.85, 1.15]` | `[-1.65, 1.65]` | `[-1.65, 1.65]` | Overhead swing safe |
| `forearm_l/r` | `forearm.L/R` | `[-2.35, 0.00]` | `[-0.95, 0.95]` | `[-0.65, 0.65]` | Zero hyperextension |
| `hand_l/r` | `hand.L/R` | `[-1.15, 1.15]` | `[-0.95, 0.95]` | `[-0.95, 0.95]` | Wrist articulation |
| *(locked)* | `shin.L/R` | `[0.00, 2.30]` | `[-0.20, 0.20]` | `[-0.15, 0.15]` | Zero backward knees |

## 5. Extending Humanoid Motions Safely

1. Keep `pelvis`, `shoulder.L/R`, and `thigh.L/R` rest pivots immutable and preserve existing `CANONICAL_BONES` indices (0..19) and all 68 existing action names.
2. Add new prop/tool/instrument clips to both `src/motion/ArtisanInstrumentOffhandMotion.js` and `godot/scripts/motion/npc_tool_instrument_motion.gd` with matching Fourier-2 tracks, phase splits, and item bindings; leave `lowerBodyLocked` true for upper-body overlays.
3. Keep `forearm_l/r` `rx <= 0.0` and `shin.L/R` `rx >= 0.0` across all sampled times and crossfades; never write non-facial bones in Stage 8 (`godot/scripts/motion_frame_applier.gd`).
4. If editing `data/motion_library/v2/*`, recompile with `node scripts/export/compile-motion-program.mjs` and confirm `data_mirror_parity` and `v2_action_vocab_alignment` stay green.
5. Do not introduce `three` imports in content packs or motion specs, `ParticleProcessMaterial`, static `Seed*Node` type annotations, spaced middots, or Unicode emoji.
6. Run verification:
   - `node --test tests/artisan-and-offhand-motion.test.js`
   - `npm run eng:ssot-governance -- --strict`
   - On Godot hosts: `godot --headless --path godot --script res://tests/headless_humanoid_actions_v2.gd`
