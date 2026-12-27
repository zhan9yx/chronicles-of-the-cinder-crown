# Combat VFX and Procedural Audio Pipeline

Authoritative architecture reference for the Godot 4.7 Forward+ combat feedback spine, modular `u_local_time` cel GDShaders, weapon blade ribbons, `MultiMeshInstance3D` debris banks, 9-school sculpted spells, 14 weapon styles, 7 monster weapon variants, procedural audio cues, and the `combat-vfx-lab.html` WebGL2 sandbox.

---

## 1. Canonical Runtime Spine

Every combat hit, block, parry, projectile release, elemental reaction, and spell cast flows through one fail-closed pipeline driven strictly by published `action_seq` IDs:

```text
Published action_seq (Rust / simulation authority)
  -> godot/scripts/combat_feedback.gd      (CombatFeedback: hitstop, recoil, shake, telegraph pool, style/school profiles)
  -> godot/scripts/effect_routes.gd        (EffectRoutes: 12 route categories, dedup ring, priority eviction, quality scaling)
  -> godot/scripts/vfx_pool.gd             (VfxPool: zero-ParticleProcessMaterial ShaderMaterial pools + owns actors/ribbon)
       |- godot/scripts/combat_vfx_actors.gd   (CombatVfxActors: 19 actor kinds, 3 MultiMesh banks, 4 flash lights, hit flash)
       |- godot/scripts/combat_blade_ribbon.gd (CombatBladeRibbon: 6 pooled Catmull-Rom world-space weapon trails)
  -> godot/scripts/seed_audio_director.gd  (SeedAudioDirector: synthesized AudioStreamWAV SFX, ambience, occlusion)
```

Key spine guarantees:
- **Fail-closed action gating**: Unpublished or non-positive `action_seq` triggers are rejected with `"UnpublishedActionSeq"`, and `(action_seq, channel)` pairs are deduplicated.
- **Hitstop-synced time**: `CombatFeedback` caps max-merged hitstop at `HIT_STOP_MAX_S = 0.12 s` (`HIT_STOP_TIME_SCALE = 0.05`). All modular VFX shaders advance via `u_local_time` stepped with hitstop-scaled `fx_dt` rather than global `TIME`.
- **Priority preemption**: `EffectRoutes` arbitrates 12 categories (`hit_impact = 100`, `spell = 90`, `flame = 80`, `ice_shards = 75`, `splash = 70`, `sparks = 65`, `wave_break = 60`, `steam = 45`, `mist_spray = 35`, `foam = 20`, `rain_snow = 15`, `dust = 10`) scaled by RTX 30-series quality tiers (`low = 0.35`, `medium = 0.65`, `high = 1.0`, `ultra = 1.4`).
- **Idempotent zero-leak teardown**: `VfxPool`, `CombatVfxActors`, and `CombatBladeRibbon` release all GPU holders in `shutdown()`, `_exit_tree()`, and `NOTIFICATION_PREDELETE`, guaranteeing `active_rid_holders == 0`.

---

## 2. Six Modular `u_local_time` GDShaders (`godot/shaders/`)

All modular combat shaders eliminate `hint_depth_texture` overhead, use zero external textures, and synchronize strictly to hitstop-scaled `u_local_time`:

| Shader | Role |
| --- | --- |
| `godot/shaders/seed_vfx_slash.gdshader` | Hard-edged cel directional slash arcs with Voronoi streak erosion driven by `u_local_time` |
| `godot/shaders/seed_vfx_beam_bolt.gdshader` | Decoupled bolt, arrow, arcane beam, and quantized jagged lightning streaks |
| `godot/shaders/seed_vfx_volume_cel.gdshader` | Cel-stepped volumetric spell orbs, pillars, cones, and nova plumes |
| `godot/shaders/seed_vfx_sigil.gdshader` | Crisp rotating ground rune circles, cast sigils, and AoE telegraphs |
| `godot/shaders/seed_hit_flash_overlay.gdshader` | Shared `material_overlay` target impact flash (`HIT_FLASH_SLOT_CAPACITY = 16`) |
| `godot/shaders/seed_blade_ribbon.gdshader` | Dual-layer weapon swing trail: cel wake backing (`u_pass_mode = 0`) + HDR razor outer edge (`u_pass_mode = 1`) |

Legacy shared combat shader `godot/shaders/seed_combat_vfx.gdshader` (also `u_local_time`-driven) remains loaded as fallback inside `CombatVfxActors`. Note: `godot/scripts/seed_ammunition.gd` is tracked by `npm run eng:ssot-governance` to migrate any remaining `StandardMaterial3D` ribbons onto `seed_vfx_beam_bolt.gdshader`.

---

## 3. Weapon Blade Ribbon (`combat_blade_ribbon.gd`)

`CombatBladeRibbon` provides zero-GC world-space swing trails driven directly by calibrated `godot/data/armory_v1.json` model-space `grip_m` (hilt) and `tip_m` (blade tip) sockets transformed into world space:

- **Fixed pool**: `DEFAULT_EMITTER_CAPACITY = 6` emitters x `RIBBON_SEGMENTS = 24` Catmull-Rom-smoothed quad segments (`MAX_RAW_SAMPLES = 12` ring buffer per emitter).
- **Pre-allocated buffers**: Reuses `PackedVector3Array`, `PackedVector2Array`, and `PackedFloat32Array` in place with zero per-frame allocations.
- **Timing and dedup**: `SAMPLE_LIFETIME_S = 0.22 s`, `MIN_SAMPLE_DIST_SQ = 0.0004`, rejecting non-finite or degenerate hilt-to-tip segments cleanly.
- **Dual-layer pass**: Renders `node_wake` (`u_pass_mode = 0`) behind `node_edge` (`u_pass_mode = 1`, `emission_energy * 1.35`) for crisp cel readability at high swing speed.

---

## 4. `MultiMeshInstance3D` Debris Banks & Actor Pool (`combat_vfx_actors.gd`)

`CombatVfxActors` pre-allocates `DEFAULT_POOL_CAPACITY = 32` pooled effect slots across 19 `ACTOR_KINDS` (`slash_arc`, `heavy_cleave`, `overhead_slam`, `thrust_lance`, `dual_flurry_x`, `parry_dome`, `shield_bash`, `bow_trail`, `bolt_streak`, `spell_sigil`, `spell_orb`, `spell_orb_faceted`, `spell_beam`, `spell_lightning_chain`, `spell_cone`, `spell_nova`, `spell_pillar`, `spell_zone`, `hitspark_star`), plus:

- **3 `MultiMeshInstance3D` banks** (`MULTIMESH_BANK_CAPACITY = 96` instances each, zero `ParticleProcessMaterial`):
  1. `chamfered_debris` (`_build_chamfered_debris_mesh()`) for stone, dirt, and heavy smash chips.
  2. `faceted_shard` (`_build_cross_crystal_mesh(0.14)`) for frost, crystal, and arcane splinters.
  3. `diamond_spark` (`_build_diamond_spark_mesh()`) for steel clash and parry bursts.
- **Pooled light rig**: `FLASH_LIGHT_CAPACITY = 4` `OmniLight3D` flashes recycled without scene-tree churn.
- **Hit-flash overlay pool**: `HIT_FLASH_SLOT_CAPACITY = 16` slots reusing `seed_hit_flash_overlay.gdshader`.

---

## 5. Spell Schools (9), Weapon Styles (14), and Monster Variants (7)

### 9 Canonical Spell Schools (`SPELL_SCHOOL_PROFILES` / `NINE_CANONICAL_SPELL_SCHOOLS`)
Every school executes a 3-stage `charge_actor -> delivery_actor -> detonation_actor` sequence (distinct from the 4 elemental surface reaction families in `ELEMENTAL_FAMILY_PROFILES`):

`fire`, `frost`, `lightning`, `water`, `arcane`, `earth`, `nature`, `shadow`, `holy`

### 14 Physical Weapon Styles (`WEAPON_STYLE_PROFILES`)
Kept strictly separate from the locked 11-entry `WEAPON_INTENT_CUES` table:

`1h_sword`, `sword_shield`, `2h_greatsword`, `2h_hammer`, `polearm_spear`, `1h_axe`, `1h_mace`, `whip`, `dagger_dual`, `bow_ranged`, `crossbow`, `staff_melee`, `unarmed`, `hybrid_spellsword`

### 7 Monster Weapon Variants (`MONSTER_WEAPON_VARIANT_STYLE_MAP`)
Resolved via `CombatFeedback.resolve_monster_weapon_cue_style(variant_id, weapon_id)`:

| Variant ID | Mapped Weapon Style |
| --- | --- |
| `goblin_shiv_flurry` | `dagger_dual` |
| `orc_greataxe_cleave` | `2h_greatsword` |
| `kobold_pick_thrust` | `polearm_spear` |
| `boarfolk_spear_charge` | `polearm_spear` |
| `skeleton_halberd_sweep` | `polearm_spear` |
| `drow_crossbow_snap` | `bow_ranged` |
| `troll_greatclub_overhead` | `2h_hammer` |

---

## 6. Procedural Audio (`seed_audio_director.gd`)

`SeedAudioDirector` synthesizes deterministic `AudioStreamWAV` assets on init with zero external audio-file dependencies, supporting pitch jitter, distance attenuation, acoustic zones, indoor lowpass dampening, and headless dummy-driver safety:

- **Locked base cue contract**: `CUE_IDS == 26` (`footstep_stone`, `footstep_grass`, `footstep_water`, `jump`, `land`, `dodge_roll`, `sword_swing`, `hit_impact`, `hit_crit`, `guard_clang`, `spell_water`, `spell_fire`, `spell_ice`, `steam_hiss`, `ice_shatter`, `bucket_scoop`, `bucket_pour`, `sluice_gate`, `door_open`, `chest_open`, `craft_anvil`, `coin_clink`, `quest_chime`, `ui_click`, `ui_error`, `evolution_fanfare`).
- **Combat/spell extension bank**: `COMBAT_SPELL_CUE_IDS` adds 28 combat and school cues (`heavy_swing`, `hit_crush`, `thrust_whoosh`, `hit_pierce`, `bow_creak`, `bow_release`, `arrow_thunk`, `crossbow_crank`, `crossbow_snap`, `bolt_thunk`, `shield_raise`, `shield_block`, `parry_ring`, `dagger_slash`, `dodge_whoosh`, `splash`, `spell_charge`, `spell_burst`, `zap_crackle`, `fire_whoomp`, `ice_crack`, `spell_lightning`, `spell_arcane`, `spell_earth`, `spell_nature`, `heal_chime`, `spell_shadow`, `spell_holy`).

---

## 7. WebGL2 Preview Sandbox (`combat-vfx-lab.html`)

Use `combat-vfx-lab.html` (`src/dev/combatVfxLabApp.js`) backed by `src/engine/KinematicCombatAndSpellVfx3D.js` for rapid WebGL2 iteration with ACES Filmic tone mapping before exporting or tweaking Godot shaders:
- Reuses `HeroicMiniatureSculptor3D`, `WeaponSlashRibbon3D`, `PooledSpellVfxDirector3D`, `KinematicActionChoreographer3D`, `AdaptiveBossTelegraphDirector3D`, and `PooledSpellPointLightRig3D`.
- Supports deterministic capture parameters (`?preset=<school_or_style>&t=<seconds>` and `?grid=all`).
- Never build CPU software-rasterizer mockups for VFX previews.

---

## 8. Hard Invariants (Must Never Regress)

| Invariant | Required Value | Verified By |
| --- | --- | --- |
| `ParticleProcessMaterial` in `godot/scripts/` | `0` | `npm run eng:ssot-governance -- --strict` |
| `WEAPON_INTENT_CUES` count | `11` | `godot/scripts/combat_feedback.gd` |
| `ELEMENTAL_FAMILY_PROFILES` count | `4` (`wet`, `shock`, `burn`, `freeze`) | `godot/scripts/combat_feedback.gd` |
| `CUE_IDS` count | `26` | `godot/scripts/seed_audio_director.gd` |
| `active_rid_holders` after `shutdown()` | `0` | `VfxPool`, `CombatVfxActors`, `CombatBladeRibbon`, `EffectRoutes` |
| Weapon ribbon sockets | `armory_v1.json` `grip_m` / `tip_m` | `npm run eng:ssot-governance -- --strict` |
