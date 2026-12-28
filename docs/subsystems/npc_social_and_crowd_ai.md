# NPC Social and Crowd AI

Authoritative architecture reference for deterministic multi-NPC social clustering, tavern hearth gatherings, weather shelter migration, town-bell raid crowd splitting, and caravan escort convoy formations in `rust/seed_core/src/npc_social_group.rs`.

This module complements single-NPC routines in `rust/seed_core/src/daily_jobs.rs` and squad combat geometry in `rust/seed_core/src/formation.rs`. Do not add crowd logic to `rust/seed_core/src/world_life.rs` (reserved for worksites, 216A power delivery, crew liveness, and lot spoilage substitution) or duplicate collective decision tables in GDScript.

---

## 1. Canonical Dependencies & Reuse

`npc_social_group.rs` introduces zero duplicate enums for professions, schedules, weather, alerts, or moods. It reuses directly from `crate::daily_jobs`:

- `NpcProfession` (16 professions including `Guard`, `Merchant`, `Blacksmith`, `Alchemist`, `Innkeeper`, `Bard`, `Townsfolk`)
- `NpcSchedulePhase` (`Dawn`, `Morning`, `Midday`, `Evening`, `Night`)
- `SocietyWeather` (`Clear`, `Rain`, `Storm`, `Snow`)
- `WarAlert` (`Peace`, `Alert`, `Raid`, where `Alert` represents heightened caution)
- `NpcSocialMood` (`Neutral`, `Friendly`, `Cheerful`, `Focused`, `Stern`, `Suspicious`, `Tired`, `Fearful`, `Pained`, `Reverent`)

Because `SocietyWeather` does not include an ashfall variant, ashfall conditions are passed explicitly via `is_ashfall: bool` on cluster, tavern, and shelter inputs.

Coordinate convention matches `rust/seed_core/src/formation.rs`:
- Right-handed XZ basis with `+Y` up.
- Forward tangent `fwd = (fwd_x, fwd_z)` normalized on XZ; right vector `right = (-fwd_z, fwd_x)`.
- Facing yaw follows `atan2(dx, dz)` so `+Z` maps to `0.0` rad and `+X` maps to `+PI/2` rad.

---

## 2. Core Data Types

| Type | Role |
| --- | --- |
| `SocialNpcMember` | Per-NPC snapshot (`actor_id`, `profession`, `pos`, `mood`, `is_on_duty`, `is_exposed`, `injured`, `preferred_anchor_id`). |
| `SocialAnchorKind` | `MarketStall`, `TownWell`, `BardStage`, `TavernHearth`, `Awning`, `InnShelter`, `KeepShelter`, `ShopShutter`, `GateMuster`, `PlazaMuster`. |
| `SocialAnchor` | World anchor position, base radius, seat/shelter `capacity`, `facing_yaw_rad`, `is_covered`, and `is_indoor`. |
| `SocialGroupError` | Validation error enum for `compute_caravan_convoy_slots` (`InsufficientCorridorPoints`, `DegenerateCorridor`, `InvalidSpacing`). |
| `GossipCluster` / `GossipMemberSlot` | 2 to 5 person ring geometry, `speaker_id`, `listener_ids`, `propagated_mood`, facing yaw, and gesture hints. |
| `TavernSeatAssignment` / `TavernSlotKind` | `StagePerformer`, `SeatedHearth`, or `StandingArc` slots with ring layer and yaw. |
| `ShelterAssignment` / `ShelterDirective` | `ContinueRoutine`, `AlreadySheltered`, `SeekShelter`, `PatrolInCloak`, or `AwaitOverflow`. |
| `RaidMemberOrder` / `RaidResponseRole` | `ContinueRoutine`, `EvacuateShelter`, `BarricadeShop`, or `MusterDefense` with `urgency01` and safe vector. |
| `CaravanConvoyLayout` / `CaravanRole` | Core `wagon_slots`, `member_slots` (`VanguardScout`, `MerchantLead`, `WagonDriver`, `FlankLeft`, `FlankRight`, `Rearguard`), and `inactive_actor_ids`. |

All public input and output structs derive `Serialize` and `Deserialize` for future `SeedNpcAgentNode` JSON bridging.

---

## 3. The Five Collective Solvers

### 3.1 Market & Plaza Gossip Rings (`evaluate_social_clusters`)
- Groups off-duty, uninjured NPCs within `gather_radius_m` into 2 to 5 person rings (`MIN_GOSSIP_CLUSTER_SIZE = 2`, `MAX_GOSSIP_CLUSTER_SIZE = 5`).
- Splits groups larger than 5 balanced via `partition_cluster_sizes` (for example, 6 splits into `[3, 3]`) so no singleton is stranded.
- Multiple rings at one anchor expand concentrically to prevent overlap.
- Rotates `speaker_id` deterministically via `(tick / turn_duration_ticks + cluster_hash) % len`, while a `Bard` on a `BardStage` anchors as performer and faces `anchor.facing_yaw_rad`.
- Propagates mood via `propagate_social_mood` (cheerful/bard lifts neutral/tired listeners; fearful spreads suspicious in peace or fearful under `WarAlert::Alert`; `Pained` is preserved).
- Suppresses uncovered outdoor rings during `Night`, inclement weather, ashfall, or `WarAlert::Raid`.

### 3.2 Tavern Hearth & Bard Circle Gathering (`assign_tavern_hearth_seats`)
- Activates during `Evening`, `Night`, `Rain`, `Storm`, `Snow`, or `is_ashfall`; suppressed during `WarAlert::Raid` or clear daytime.
- Places eligible `Bard`s on `BardStage` performer slots first, prioritizes `injured` off-duty patrons next, and excludes `is_on_duty` NPCs (`on_duty_actor_ids`).
- Fills inner `SeatedHearth` ring first, then staggered outer `StandingArc` rings respecting chord separation (`min_spacing_m`).
- Clamps strictly to `anchor.capacity` and reports excess NPCs in `overflow_actor_ids`.

### 3.3 Weather Shelter-Seeking Flocking (`compute_shelter_migration`)
- Activates on `Rain`, `Storm`, `Snow`, or `is_ashfall`.
- Keeps uninjured `Guard`s on patrol with raised cloaks (`ShelterDirective::PatrolInCloak`, `cloak_raised = true`). Injured guards seek shelter with civilians.
- Leaves already indoor/covered civilians (`!is_exposed`) in `AlreadySheltered` without consuming awning slots.
- Assigns exposed civilians nearest-first to covered anchors using non-overlapping concentric packing (`packed_cluster_slot`), clamping to `capacity` and reporting excess in `overflow_actor_ids` (`AwaitOverflow`).

### 3.4 Town-Bell Raid Muster & Civilian Evacuation (`compute_raid_civilian_response`)
- Inactive on `WarAlert::Peace` (`ContinueRoutine`).
- Escalates on `WarAlert::Alert` (`alert_active = true`, `bell_rung = false`, `urgency01 = 0.65`) and `WarAlert::Raid` (`bell_rung = true`, `urgency01 = 1.0`).
- Deterministically splits the crowd:
  - Uninjured `Guard`s and IDs listed in `militia_actor_ids` -> `MusterDefense` at `GateMuster` (closest to `threat_origin` first) then `PlazaMuster`, arranged in staggered ranks facing the threat.
  - Uninjured `Blacksmith`, `Alchemist`, and `Innkeeper` -> `BarricadeShop`, snapping to `ShopShutter` anchors within `DEFAULT_SHOP_SHUTTER_RANGE_M` (25 m).
  - Civilians, `Merchant`s, and injured personnel of any profession -> `EvacuateShelter`, scoring keep/inn/hearth/awning anchors away from `threat_origin`, clamping to `capacity`, and emitting fallback flee waypoints on overflow (`overflow_shelter_actor_ids`).

### 3.5 Caravan Escort Convoy Formation (`compute_caravan_convoy_slots`)
- Samples a validated XZ-arc-length polyline (with linear Y elevation interpolation) for `wagon_slots` and `member_slots`.
- Dead members (`!alive`) are routed to `inactive_actor_ids`.
- Assigns `Merchant` lead (or first non-guard), additional non-guards to `WagonDriver`, and cycles `Guard`s across `VanguardScout`, `Rearguard`, `FlankLeft`, and `FlankRight` with role-staggered offsets.
- When longitudinal arc clamps at `0.0` or `total_length_m`, deterministic role-indexed lateral offsets preserve non-overlapping coordinates.

---

## 4. Guaranteed Invariants

- **Panic-free & safe**: zero `unsafe`, zero `.unwrap()`, zero `.expect()`, zero NaN/Inf propagation.
- **Determinism & permutation invariance**: inputs are deduplicated and sorted via `BTreeMap` / `BTreeSet` by canonical IDs; identical outputs occur regardless of slice order or repeated runs.
- **Zero coordinate stacking**: chord-based radius floors, concentric ring offsets, ranked muster lines, and clamped-convoy lateral offsets prevent NPC overlap across all five solvers.
- **Strict capacity clamping**: tavern hearths, weather shelters, and raid keeps/gates never exceed `anchor.capacity`; excess actors are reported explicitly.

---

## 5. Integration Points & Maintenance Rules

```text
rust/seed_core/src/npc_social_group.rs
  + rust/seed_core/src/daily_jobs.rs (single-NPC choreography, InterruptStack)
  + rust/seed_core/src/formation.rs (squad combat geometry, shared XZ basis)
  -> rust/seed_gdext/src/npc_agent_node.rs (SeedNpcAgentNode JSON bridge, future wave)
  -> godot/scripts/world_services/world_society_service.gd (WorldSocietyService)
     - resolve_civic_npc_cluster_step(...) can forward cluster inputs to SeedNpcAgentNode
     - resolve_guard_raid_intercept(...) consumes MusterDefense guard lists
```

**Maintenance rules for future agents**:
1. Never duplicate `NpcProfession`, `SocietyWeather`, `WarAlert`, or `NpcSocialMood` locally; extend `daily_jobs.rs` only when a genuinely new canonical domain state is approved.
2. Never place monster pack or camp logic here; wild monster camps belong exclusively in `rust/seed_core/src/ecology_ai.rs`.
3. When bridging through `rust/seed_gdext/src/npc_agent_node.rs`, pass serialized JSON payloads matching these structs and keep GDScript references untyped (`var agent = ...`, never static `SeedNpcAgentNode` type annotations).
4. Re-run `rust/seed_core/tests/w16_npc_social_group_ai.rs` whenever adjusting slot radii, capacity rules, or mood propagation tables.
