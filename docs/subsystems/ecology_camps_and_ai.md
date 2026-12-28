# Ecology, Camps, and AI

Authoritative architecture reference for wild monster doctrines, collective camp coordination, NPC daily routines, combat tactics, squad formations, raid planning, and the GDExtension bridge into Godot 4.7.

---

## 1. Critical Disambiguation: `world_life.rs` vs `ecology_ai.rs`

> **Warning**: Do **not** place monster AI state machines, camp alarms, patrol logic, or combat decision trees in `rust/seed_core/src/world_life.rs`.

| Module | Actual Responsibility |
| --- | --- |
| `rust/seed_core/src/ecology_ai.rs` | All 35 `WildMonsterSpecies` AI doctrines, perception, interrupt stacks, camp-life intents, and `decide_collective_camp_behavior` coordinator. |
| `rust/seed_core/src/world_life.rs` | Worksites (`Farming`, `Ranching`, `Fishing`, `Hunting`, `Mining`, `Cooking`, `Smithing`, `Shop`, `Camp`, `MerchantGuild`, `ShippingRoute`), 216A actual power delivery (`delivered_work_j`), crew liveness/reassignment, lot spoilage substitution, and once-only offline settlement. |

---

## 2. Authoritative Data Flow

```text
rust/seed_core/src/ecology_ai.rs (35 WildMonsterSpecies + CollectiveCampInput/Decision)
rust/seed_core/src/daily_jobs.rs (JobOffer, InterruptStack, DutyHours, choreograph_npc_action)
rust/seed_core/src/combat_tactics.rs (IntelligenceTier, TacticalOrders, decide)
rust/seed_core/src/formation.rs (Phalanx/Wedge/etc., friendly-fire corridor checks)
rust/seed_core/src/raid_planner.rs (4 squads x 6 seats = 24, commander authority)
  -> rust/seed_gdext/src/npc_agent_node.rs (SeedNpcAgentNode)
  -> godot/scripts/world_services/world_society_service.gd (WorldSocietyService, Service 5/11)
  -> godot/scripts/seed_npc_ecology_runtime.gd (SeedNpcEcologyRuntime)
```

Visual family metadata lives separately in `src/ai/ecology/FamilyProfile.js`, `src/ai/ecology/FamilyCatalog.js`, and `src/core/creature_motion/FamilyVisuals.js`. Do not mix decision logic into `src/content/packs/fauna/`.

---

## 3. `ecology_ai.rs` (35 Species + Collective Camp Coordinator)

### 35 `WildMonsterSpecies` Doctrines
Every species has a structured `SpeciesAiDoctrine` returned by `species_ai_doctrine(species)` (or `all_species_ai_doctrines()`):
- Original 15 wild & camp species: `Wolf`, `Bear`, `WildBoar`, `Slime`, `CaveSpider`, `GiantBat`, `Lizardfolk`, `Zombie`, `Ghoul`, `Ogre`, `Troll`, `Bandit`, `GiantRat`, `Goatman`, `Werewolf`.
- 5 camp races: `Goblin`, `Kobold`, `Orc`, `Boarfolk`, `Skeleton`.
- 14 expansion & elemental families: `Antfolk`, `Dragonkin`, `Dryad`, `Ghost`, `Griffin`, `Harpy`, `ManEatingPlant`, `SnowLeopard`, `Treant`, `Vampire`, `WindSprite`, `Crow`, `FireElemental`, `IceElemental`.
- Standalone spider family: `SilversilkSpider`.

### Collective Camp State Machine
`WorldSocietyService` mirrors the 6 canonical camp alert states without duplicating AI tables:
1. `calm_routine`
2. `curious_investigate`
3. `horn_alarm_rally` (`CAMP_ALARM_CHANNEL_SEC = 1.4`)
4. `coordinated_engage`
5. `retreat_burrow`
6. `victory_celebrate`

`decide_collective_camp_behavior(&CollectiveCampInput) -> CollectiveCampDecision` assigns per-member `CampMemberOrder`s (sentry horn-raising, flanking, retreat, rally) deterministically from camp member snapshots and shared alert level.

---

## 4. Supporting Simulation Modules

- **`rust/seed_core/src/daily_jobs.rs`**:
  - `JobOffer` eligibility (limb integrity, expiration tick), `InterruptStack` suspend/resume discipline, `DutyHours`.
  - `choreograph_npc_action` deterministically resolves animations/postures across 16 professions, 5 schedule phases, weather, greetings, dialogue, and injury fallback.
- **`rust/seed_core/src/combat_tactics.rs`**:
  - 5-tier `IntelligenceTier` (`Instinct`, `Low`, `Medium`, `High`, `Mastermind`) derived from `personality.intelligence`.
  - Separates target observation from action observation (blind-spot anti-cheat), honors limb fallbacks, checks cover/elevation (`ELEVATION_ADVANTAGE_THRESHOLD_M`), and emits `CausalTrace` records.
- **`rust/seed_core/src/formation.rs`**:
  - Pure math formation geometry (e.g. `Phalanx`, `Wedge`), obstacle path-clearance checks, and ranged friendly-fire corridor checks (`DEFAULT_FRIENDLY_FIRE_CORRIDOR_M = 0.75`).
- **`rust/seed_core/src/raid_planner.rs`**:
  - Coordinates up to 4 squads x 6 seats (`raid_seats.rs`, 24 total). Dead, absent, or unauthorized commanders fail closed and cannot issue orders; squads fall back to autonomous decisions.

---

## 5. Godot Runtime Layer

- **`rust/seed_gdext/src/npc_agent_node.rs`** (`SeedNpcAgentNode`): GDExtension bridge exposing `seed_core` AI decisions to GDScript. Remember: GDScript must never use static `SeedNpcAgentNode` type annotations (use untyped references).
- **`godot/scripts/world_services/world_society_service.gd`** (`WorldSocietyService`): Coordinates NPC schedules, `SeedLivingSocietyV2`, station economy, dialogue flags, and camp state transitions (`CAMP_SEARCH_DECAY_SEC = 12.0`, `CAMP_BAIT_RADIUS_M = 12.0`).
- **`godot/scripts/seed_npc_ecology_runtime.gd`** (`SeedNpcEcologyRuntime`): Hydrates exported voxel NPCs and Option B creatures, applies distance LOD and animation throttling:
  - Near cloth `< OutfitLOD.NEAR_M`, sleep `OutfitLOD.MID_M`.
  - Shadow cull `>= 35.0 m` (`2.0 m` hysteresis); tiny actor shadow threshold `0.35 m`.
  - Animation throttle `0.10 s` at `35.0 m`, `0.25 s` at `85.0 m`.

---

## 6. Do NOT Reinvent

| Need | Reuse This SSOT | Do Not Build |
| --- | --- | --- |
| Wild monster / camp AI behavior | `rust/seed_core/src/ecology_ai.rs` via `SeedNpcAgentNode` | GDScript switch tables over species names |
| Worksite scheduling & waterwheel output | `rust/seed_core/src/world_life.rs` | Anim-angle-based production counters |
| NPC schedules & interrupt stack | `rust/seed_core/src/daily_jobs.rs` | Ad-hoc timers inside NPC scripts |
| Squad formation & line-of-fire | `rust/seed_core/src/formation.rs` | Manual ring offsets per combat script |
| 24-seat raid command authority | `rust/seed_core/src/raid_planner.rs` + `raid_seats.rs` | Unvalidated squad target broadcasts |
