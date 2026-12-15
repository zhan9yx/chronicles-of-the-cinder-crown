# Living Monster Ecology, Adaptive Spawning, Tactical AI & 24-Member Raid Systems
> **Engineering Reference for *Chronicles of the Cinder Crown* (`烬冠之门`)** — JS + Three.js + WebGL2 + Tauri  
> **Contract Alignment (Read-Only)**: Consumes `WorldClock`/`DayPhase` (`src/contracts/Time.d.ts`), `HubTopology` (`HubTopology.d.ts`), `Rig`/`GarmentDefinition`/`EquippedSlots` (`Rig.d.ts`, `Character.d.ts`), `EncounterRarityTier`/`HiddenFortuneVector` (`Rewards.d.ts`), `CombatService` (`Combat.d.ts`), and host-authoritative `NetworkRuntime` (`Multiplayer.d.ts`). Never mutates frozen `src/contracts/**`.

---

## 1. Living Monster Daily Ecology & Camp AI

### 1.1 Non-Combat Schedule & Environmental Reactivity
All non-combat routines read `WorldClock.getCalendarDate().phase` (`dawn | morning | noon | afternoon | golden_hour | dusk | night | midnight`) plus `weather` (`clear | rain | storm | fog | blizzard`) — never an independent `hourOfDay` copy.

- **Daily Rhythm**: `dawn` wake + check campfire/roasting meat → `morning/afternoon` split by camp role (foragers/hunters cycle `forage → drink → roost`; sentries climb watchposts; idlers socialize) → `dusk/golden_hour` return to fire, eat, laugh/brawl → `night/midnight` shift rotation (1–2 sentries awake, rest sleep; weapons stowed on racks or beside bedrolls).
- **Systemic Chemistry & Sandbox Reactions** (rule-driven via entity material/element tags, zero bespoke quest scripts):
  - **Food / Bait**: Dropped edible items within `12m` generate a `FOOD_BAIT` stimulus; hungry/idle low- or mid-INT monsters break routine to sniff, eat, or squabble over it.
  - **Hazards / Bombs**: Mid/High-INT units detecting `tag: 'explosive'` within `4m` either sprint away (`int < 8`) or execute `kick_hazard` (`int >= 8`) toward the player or away from campfires.
  - **Weather, Fire & Metal**: `rain/storm` extinguishes unroofed campfires and pushes idlers under overhangs; `storm` causes conductive (`material: 'metal'`) gear to emit spark pre-warnings, prompting Mid/High-INT monsters to drop/unequip metal or flee conductors. Unlit wooden clubs may be dipped into active campfires during combat to gain `fire_coated`.
  - **Dynamic Weapon Pickup & Sentry Horn**: Waking unarmed or disarmed units query `CampTerritory.weaponRacks` or ground items within `10m` (fallback: throw rocks/unarmed). Sentries spotting an intruder run to blow a horn (`ALERT_HORN`, 1.4s interruptible channel) broadcasting a `45m` acoustic alert; stealth kills prevent hive-mind camp alerts.

### 1.2 Sensory Perception, Memory Decay & LOD Tick Budget
Replace binary vision checks with continuous **suspicion accumulation (`0..100`)** and **decaying sensory memory**:
- **Vision**: Dual-cone dot-product test — **Foveal** (`±35°`, range `24m`, `+48/s` suspicion) and **Peripheral** (`±75°`, range `14m`, `+18/s`), scaled by distance falloff `1 - (d / range)^2`, target posture (`crouch: 0.55x`, `stealthGrass: 0.4x`), light level, and `disguiseMask` override (triggers `CURIOUS_SNIFF` instead of immediate hostility unless player attacks or stays `<2.5m` too long).
- **Hearing**: Acoustic events `{ origin, loudnessM, priority, tag }` attenuated by wall/terrain occlusion (`-50%` per solid voxel barrier).
- **Alert FSM**: `ROUTINE → SUSPICIOUS (25..99) → INVESTIGATE (walk to LKP) → ALERT_HORN (if sentry & unalerted camp) → COMBAT (100) → SEARCH_LKP (on LOS loss, sweep 8–14s while certainty decays) → RETURN_CAMP`.
- **Distance LOD Scheduler** (host-authoritative; caps LOS raycasts at `<= 4/frame` via round-robin queue):
  | Tier | Distance to Nearest Player | Tick Rate | Simulation Fidelity |
  | :--- | :--- | :--- | :--- |
  | `LOD0` | `<= 28m` (or in combat) | `20 Hz` | Full sight/hearing, BT/combat, micro-social beats, local steering |
  | `LOD1` | `28m – 65m` | `5 Hz` | Coarse sight (staggered LOS), camp beat playback (alive from a ridge!) |
  | `LOD2` | `65m – 140m` | `0.5 Hz` | Anchor-to-anchor schedule teleport/lerp, no raycasts, instanced anim intent |
  | `LOD3` | `> 140m` | On phase change | Statistical camp state only; materialize positions when entering `LOD2` |

### 1.3 Core Reusable Data Structures (JS/TS Reference)
```js
/** @typedef {'idle_sit'|'chat_gesture'|'laugh_clap'|'eat_roast'|'sleep_prone'|'patrol_walk'|'horn_blow'|'pickup_weapon'|'kick_hazard'|'sniff_curious'|'cower_surrender'|'roar_rally'} AnimationIntentTag */

const EcologySchedule = {
  speciesId: 'goblin_scavenger', // also: 'skeleton_warden'|'lizardfolk_stalker'|'mossback_bear'|'mire_slime'
  diurnalType: 'diurnal',        // 'diurnal' | 'nocturnal' | 'crepuscular' | 'tireless' (undead/slimes)
  phaseSlots: {
    dawn:        { activity: 'wake_gather', anchor: 'campfire',    fallback: 'roost',   weight: 1.0 },
    morning:     { activity: 'forage_hunt', anchor: 'forage_zone', fallback: 'patrol',  weight: 0.8 },
    afternoon:   { activity: 'patrol_guard',anchor: 'patrol_loop', fallback: 'campfire',weight: 0.9 },
    golden_hour: { activity: 'feast_social',anchor: 'campfire',    fallback: 'roost',   weight: 1.0 },
    night:       { activity: 'sleep_watch', anchor: 'sleep_spot',  sentryAnchor: 'watchpost' }
  },
  weatherOverrides: { storm: 'seek_shelter', blizzard: 'huddle_fire' }
};

const CampTerritory = {
  campId: 'camp_wild_042', regionId: 'wilderness_forest_ne', biomeId: 'temperate_forest',
  center: [1240, 18, -610], territoryRadiusM: 42, leashRadiusM: 68,
  alertLevel: 0, // 0=calm, 1=cautious(+30% sight), 2=combat_alarm
  anchors: {
    campfire:   { pos: [1240, 18, -610], lit: true, foodPropId: 'roast_boar_01', seatSlots: 5 },
    weaponRack: [{ pos: [1237, 18, -607], weaponIds: ['rusty_cleaver', 'oak_club', 'short_bow'] }],
    watchposts: [{ pos: [1252, 23, -615], occupantId: null, hasHorn: true }],
    sleepSpots: [[1236, 18, -614], [1238, 18, -615], [1243, 18, -614]],
    patrolLoop: [[1228, 18, -600], [1255, 18, -602], [1254, 18, -626], [1226, 18, -622]]
  },
  memberIds: [], activeBeatIds: [], physicalTracks: ['footprints', 'claw_bark', 'shed_scale']
};

const SensoryMemory = {
  actorId: 'mob_108', state: 'ROUTINE', suspicion: 0, // 0..100
  targets: new Map(), // targetId -> { lkp: Vec3, certainty: 0..1, lastSeenMs, decayRatePerSec: 0.12, stimulus: 'sight'|'sound'|'damage' }
  knownHazards: [],   // [{ entityId, pos, tag: 'explosive'|'fire'|'metal_storm', expiresMs }]
  disguiseTrustUntilMs: 0
};

const SocialInteractionBeats = [
  {
    beatId: 'campfire_story_01', anchorKind: 'campfire', minActors: 2, maxActors: 4,
    durationSec: [12, 26], interruptOnSuspicion: 20, cooldownSec: 45,
    roles: [
      { slot: 'speaker',  intents: ['chat_gesture', 'laugh_clap'], barkKey: 'camp.goblin.boast' },
      { slot: 'listener', intents: ['idle_sit', 'eat_roast', 'laugh_clap'] }
    ]
  }
];
```

| Iconic Species | Diurnal Type | Key Camp Anchors | Signature Micro-Behaviors (Visible from a Ridge at `LOD1`) |
| :--- | :--- | :--- | :--- |
| **Goblins** | `diurnal` | Campfire, weapon rack, watchpost | Roast meat dancing, loud campfire boasting/shoving, kicking bombs, dipping clubs in fire, horn alarms |
| **Skeletons** | `tireless` | Ruin alcoves, brazier, patrol loop | Rigid sentry march, dormant bone-pile rest (`sleep_prone`), clattering weapon draw, zero fear/food bait |
| **Lizardfolk** | `crepuscular` | Sun-rocks, shoreline reeds, totem | Midday basking in clusters, wading/spearfishing at dawn/dusk, silent reed crouch-ambush, tail threat display |
| **Giant Beasts** | `diurnal/nocturnal` | Forage zone, watering hole, den | Grazing/rooting, drinking, scratching bark/rock (spawns 4 track types), limping retreat to den below 25% HP |
| **Slimes** | `tireless` | Damp vents, ore/moss nodes | Slow node-grazing pulses, coalescing into larger gelatinous mass in rain, splitting on slashing damage |

---

## 2. Monster Hierarchy, Evolution & Regional Variant Spawning

### 2.1 Five-Tier Promotion Hierarchy (Zero Copyrighted IP)
Directly maps to `EncounterRarityTier (0..4)` (`src/contracts/Rewards.d.ts`) and Adventurer Guild ranks (`F..SSS`):

| Tier | Archetype Rank | Role & Capability Delta | Camp Cap / World Budget |
| :--- | :--- | :--- | :--- |
| `T0` | **Common / Grunt** | Baseline species stats, crude gear, basic attacks | Unlimited (fill remainder) |
| `T1` | **Veteran / Elite** | `1.35×` HP, `+2` perception, scarred morph, 1 extra weapon move | `<= 30%` of camp |
| `T2` | **Specialist** | Sub-class kit: `shaman | mage | archer | heavy` (plus biome `sapper`) | `1–2` per 6 camp members |
| `T3` | **Captain / Chief** | `2.4×` HP, `SquadDirector` orders, rally aura (`+25` morale), high-INT parley | Max `1` per camp/outpost |
| `T4` | **Regional Lord / King** | Unique named sovereign (`apexCreatureStates`), boss phases, breakable parts | World-budgeted (`allowDuplicateFamilyInWorld: false`, `replenishCooldownDays: null`) |

### 2.2 Probabilistic Promotion & Organic Evolution Pipeline
Deterministic base roll per spawn slot: `u = prng(hash(worldSeed, regionId, campId, slotIndex))` evaluated against a data-driven `SpawnRarityTable` (overridable via `RarityTuningProfile`):
```js
const SpawnRarityTable = {
  baseWeights: { T0: 0.68, T1: 0.19, T2: 0.095, T3: 0.032, T4: 0.003 },
  threatBandBonus: { R1_halo: [1.0, 0.2, 0.0, 0.0, 0.0], R2_frontier: [1.0, 1.0, 1.0, 0.6, 0.1], R3_wilds: [0.8, 1.2, 1.4, 1.5, 1.5] },
  luckSensitivity: [0.0, 0.15, 0.25, 0.40, 0.55] // scales @internal HiddenFortuneVector (NEVER rendered in UI)
};
```
- **Effective Tier Weight**: `W(t) = baseWeights[t] * threatBandBonus[ring][t] * (1 + clamp(fortuneScalar, -0.25, 0.45) * luckSensitivity[t])`, gated by `campCap` and `worldRarityState` (`T4` rolls fail down to `T3` if the biome sovereign slot is already `roaming` or `slain`).
- **In-World Evolution (Persistence)**: Surviving `T1/T2` monsters that rout a player party or outlive a camp raid record a `RegionDeltaPatch` (`survivalWins += 1`, `scarSeed`); at threshold `>= 2`, they promote one tier on next `DayEvent` rollover (`Veteran → Captain`), acquiring a title, upgraded gear roll, and fresh followers.

### 2.3 Regional Biome Adaptation & Procedural Wearable Composition
Never author 100 static baked meshes. Every spawned monster is composed at runtime from **`SpeciesBaseRig` + `BiomeAdaptationSpec` + `WearableLoadoutRoll`**:

| Biome (`biomeId`) | Palette / Material Shift | Morphology (`AppearanceMorph`) | Elemental Affinity | Signature Loadout Pool |
| :--- | :--- | :--- | :--- | :--- |
| `volcanic` | Basalt charcoal + ember veins (`emissive`) | Jagged obsidian horns/scales | Res `fire 50%`, Vuln `cold 25%` | Slag cleaver, cinder pot, charred hide |
| `frost` | Pale ice-slate + rime coat | Thick fur ruff, frost tusks | Res `cold 50%`, Vuln `fire 25%` | Bone spear, pelt cloak, ice-shard sling |
| `swamp` | Peat moss + toxic ochre | Webbed crest, pustule sacs | Res `poison 60%`, Vuln `fire/lightning 20%` | Blowdart, bog hook, woven reed buckler |
| `subterranean` | Deepwell pallor + biolum accent | Enlarged ears, crystal dorsal spikes | Res `earth/dark 40%`, Vuln `radiant 25%` | Mining pick, lantern flail, salt-iron helm |
| `coastal` | Barnacle teal + weathered brine | Coral carapace, finned ridge | Res `water 50%`, Vuln `lightning 35%` | Harpoon, salvaged cutlass, driftwood shield |

- **Shared Wearable Catalog**: Humanoid/semi-humanoid species equip items directly from the player `GarmentDefinition` & `AttachmentProfile` registry (`grip.L`, `grip.R`, `back.high`, `belt.L/R`, `GarmentShellLayer 0..4` with body-mask culling) using the canonical socket transform `W_item = W_bone * L_socket * L_grip^-1`.
- **Variation Hash & Loadout Roll**: `appearanceHash = fnv1a(speciesId, biomeId, tier, morphSeed, equippedIds)` drives WebGL2 mesh caching, palette uniform overrides, and `PeerActorSnapshot` replication:
```js
const WearableLoadoutRoll = {
  speciesId: 'goblin_scavenger', biomeId: 'volcanic', tier: 'T2', specialistRole: 'shaman',
  morphDelta: { heightScale: 0.96, bodyBuildId: 'slender', hornType: 'charred_ridge', paletteLut: 'volcanic_ash' },
  slotPools: { // draws from shared EquippedSlots catalog filtered by tier & biome tags
    mainHand:        ['bone_totem_staff', 'cinder_rod'],
    headwear_hat:    ['skull_crown_t2', 'ash_hood', null],
    upper_outfit:    ['tattered_shaman_vest', 'charred_hide_mantle'],
    cloak_backpiece: ['ember_fetish_cloak', null],
    waist_ornament:  ['slag_bottle_belt', 'talisman_cord']
  }
};
```

---

## 3. Weapon-Driven Repertoire & 3-Tier Intelligence AI

### 3.1 Modular Weapon Class × Attack Archetype Matrix
Decouple species identity from combat move logic by binding every attack to `(weaponClass, archetype)` plus optional `requiredPart` (supporting ecological part breaks: breaking `tail` disables `sweep`, breaking `horn/crest` disrupts `aoe_breath`, breaking `wing` grounds `leap`).

- **12 Weapon Classes**: Natural (`unarmed`, `claw`, `bite`, `tail`, `breath`) + Armed (`dagger`, `sword`, `axe`, `spear`, `bow`, `staff`, `shield`).
- **9 Attack Archetypes**: `light_slash`, `heavy_cleave`, `thrust`, `charge`, `leap`, `sweep`, `projectile`, `aoe_breath`, `guard_parry`.
- **Move Selection**: Any species BT runs one shared `SelectBestMove(actor, target, squadRole)` scorer filtering `MoveCatalog` by `actor.weaponClasses ∩ equippedWeapon.class`, `rangeMin <= d <= rangeMax`, `!brokenParts.has(move.requiredPart)`, cooldown, and `CombatActionCost` (`action | bonus | reaction`).

```js
const MoveDescriptor = {
  id: 'axe_heavy_cleave', weaponClass: 'axe', archetype: 'heavy_cleave',
  actionCost: 'action', rangeMin: 0.8, rangeMax: 2.6, arcDeg: 110,
  windupMs: 750, activeMs: 180, recoveryMs: 520, cooldownSec: 4.5,
  telegraph: { shape: 'cone', radiusM: 2.8, colorToken: 'danger_heavy' },
  requiredPart: null, interruptible: true, damageMult: 1.65,
  chemistryTag: null, animIntent: 'atk_heavy_cleave', threatMult: 1.2
};
```

### 3.2 Three-Tier Intelligence Tactical & Social Matrix

| INT Tier | Typical Species | Morale & Survival Rule | Tactical Coordination | Social / Mid-Encounter Diplomacy |
| :--- | :--- | :--- | :--- | :--- |
| **Low-INT** (`1–5`) | Beasts, Slimes, Undead thralls | Morale `0..100` drops on burst HP loss, alpha death, or fire shock. At `<25`: **Flee** along open EQS escape vector (limping to lair); if blocked or nest `<12m`, trigger **Cornered Berserk** (`+25%` speed/atk, ignore pain until death). | Instinctual pack ring-slots (max 2 frontal, remainder orbit flank at `±65°`); no cover use. | None (only food bait, fire fear, or beast-calming skill). |
| **Mid-INT** (`6–11`) | Goblin warbands, Lizardfolk scouts, Bandits, Orc raiders | Tactical morale: at `<30` or `>=40%` casualties, orderly **Retreat & Regroup** to chokepoint or nearest ally camp; calls reinforcements via horn/flare. | `SquadBlackboard` assigns `Pin/Vanguard`, `Flanker (45–90° cover path)`, `RangedCover`, `Sapper`. Uses height, bombs, oil/fire ignition, and visible callout barks (`"Flank left!"`). | Broken barks only; may drop loot & bolt if clearly outmatched. |
| **High-INT** (`12+`) | Warband Chiefs, Shaman Elders, Ancient Drakes, Sentient foes | Evaluates combat power ratio `partyPower / squadPower` every 4s. Refuses suicidal attrition unless fanatical (`zealot` tag). | Dynamic focus-fire on healers/squishies, counter-flank, spell combos (wet → lightning), baits players into killboxes. | **Full Mid-Encounter Parley FSM**: speech lines, toll/truce, bribe, intimidation, surrender, **Bluff & Deception**. |

```text
[Shared Monster Combat Root Selector]
 ├── 1. [INT >= 12 && ParleyEligible] -> ParleyFSM (offer -> intimidate|bribe|truce|surrender|bluff_ambush)
 ├── 2. [Morale < BreakThreshold]     -> Low-INT: (EscapeOpen ? FleeToLair : CorneredBerserk) | Mid-INT: RetreatAndRegroup
 ├── 3. [NeedWeapon && RackOrDrop<=10m] -> DynamicPickupWeapon (else fallback rock/unarmed)
 ├── 4. [HazardNearby <= 4m]          -> Mid/High-INT: KickHazardOrEvade | Low-INT: Scatter
 └── 5. [TacticalCombat]              -> Read SquadBlackboard.role -> PositionEQS -> SelectBestMove(weaponClass, range, parts)
```

### 3.3 High-INT Parley & Deception State Machine
Triggered when a High-INT leader is alerted (`!ambushed`) OR drops below `35% HP` / loses `>50%` squad:
1. **`PARLEY_OFFER`**: Raises hand (`animIntent: 'parley_halt'`), pauses aggro for `8s` (broken immediately if player attacks), emits dialogue offer (`toll_demand | truce_trade | surrender_plea | intimidate_warning`).
2. **Resolution Options**: Player submits `INTIMIDATE` (CHA/STR vs leader resolve), `BRIBE` (`goldGp`/item value >= `expectedLoot * 0.65`), `ACCEPT_TOLL_TRUCE` (grants 1-day camp safe passage), or `DEMAND_SURRENDER`.
3. **Bluff & Deception (`deceptionIntent`)**: Cunning leaders (`cunning >= 0.6`) may roll `feign_surrender_ambush` or `false_truce_flank`. **Fairness rule**: Deception MUST emit readable tells — an automated passive `WIS (Insight)` check against leader `CHA (Deception)` plus physical cues (hand hovering near `belt.R` dagger, hidden squadmates creeping behind cover) so observant players can counter-ambush rather than feeling cheated.

---

## 4. Hybrid World Topology & 24-Member Multi-Squad Raid System

### 4.1 Fixed Anchors + Safe-Halo Procedural Wilderness
Builds directly atop `HubTopology.d.ts` (`L0_fixed_core`, `L1_constrained_urban`, `L2_procedural_outer`) for the 5 fixed anchors (4 Capitals + Greysail Freeport) and 6 neutral frontier settlements:

| Topology Ring | Radius / Scope | Hostile Camp Density | Allowed Tiers | World Rules & Spawners |
| :--- | :--- | :--- | :--- | :--- |
| **`R0` Sanctuary** | `L0_fixed_core` + private estates | `0.0` (strict zero) | None | Truce iron-law; immune to world crises & monster aggro (`leash hard-wall`). |
| **`R1` Civilized Halo** | `L1` + `0–220m` outside gates & `35m` imperial road buffer | `0.08` camps/km² | `T0` only | Guard patrols intercept stray mobs; safe starter foraging & caravan lanes. |
| **`R2` Frontier Belt** | `220m – 900m` from hubs; around neutral settlements | `0.45` camps/km² | `T0 – T2` | Dynamic skirmishes, hunter tracks, outer Deepwell side-shaft locks (14 total). |
| **`R3` Deep Wilds / Dark Domains** | `>900m`, volcanic calderas, ruins, low-tide reef caves, Deepwell strata | `0.95` camps/km² | `T1 – T4` | Biome apex territories, raid lairs, 10-floor Deepwell bosses + relay safe camps. |

- **Biome-Specific Spawner Rules**: Volcanic calderas spawn heat-adapted ambush packs near lava fissures; coastal reef caves activate exclusively during low-tide `WorldClock` windows; ancient ruins bind undead/construct patrols to relic rooms; Deepwell floors scale strictly by strata (`F01–10` through `F91–100`) with unlocked side-shafts synced in `DeepwellProgress`.

### 4.2 Scaling 1 → 6 → 24-Member Raid & Mixed Human + NPC Architecture
One unified roster handles **Solo (1)**, **Party (2–6)**, and **Full Raid (7–24 = 4 Squads × 6 Members: `Alpha | Beta | Gamma | Delta`)**. Every slot is controller-agnostic (`human` or `npc_ai`):

```js
/** @typedef {'TANK'|'HEALER'|'DPS'|'SUPPORT'|'CC'} RaidRole */
const RaidRoster = {
  raidId: 'raid_deepwell_f50', commanderSlotId: 'A0',
  squads: [0, 1, 2, 3].map(s => ({
    squadIndex: s, leaderSlotId: `${'ABCD'[s]}0`,
    tacticalFlagPos: null, // ground-anchor rally position override
    stance: 'ENGAGE',      // 'ENGAGE' | 'HOLD_FLAG' | 'DEFENSIVE' | 'CONSERVE' | 'DISENGAGE'
    focusTargetId: null,
    slots: Array(6).fill(null) // RaidMemberSlot
  }))
};

const RaidMemberSlot = {
  slotId: 'A1', controller: 'npc_ai', // 'human' | 'npc_ai'
  peerId: null, companionId: 'npc_ironvein_warden_04',
  actorId: 'actor_npc_04', role: 'TANK', subRole: 'MAIN_TANK', // or OFF_TANK | BURST | CLEANSE
  hpRatio: 1.0, resourceRatio: 1.0, alive: true, activeDebuffs: []
};
```

### 4.3 Threat/Aggro Table, Boss Telegraphs & Raid Callouts
- **Host-Authoritative `ThreatTable`** (per combatant):
  - `deltaThreat = damage * stanceMult + effectiveHealing * 0.45 + auraBuffFlat`. (`TANK` stance = `3.5×`; `DPS`/`HEALER` = `1.0×`).
  - **Taunt**: Sets actor threat to `topThreat * 1.15 + 50` and forces `3.0s` target lock.
  - **Switch Hysteresis**: Non-current target must exceed `1.10×` current target threat in melee (`1.30×` at range) to pull aggro, eliminating erratic boss spinning. Threat decays `-8%/s` when target is unreachable or out of LOS.
- **Boss Phase & Telegraph Pipeline**:
  - `BossPhaseSpec` triggers on `hpRatio <= threshold` or `elapsedSec`, emitting structured `TelegraphHazard` (`{ id, shape: 'cone'|'ring'|'line'|'stack'|'spread'|'tether', origin, radiusM, resolvesAtMs, safeZoneHint }`) and `RaidCalloutEvent` (`{ severity, calloutKey, targetSquads, targetActorIds }`).
  - Both human HUD banners AND AI companion controllers consume the exact same `TelegraphHazard` + `RaidCalloutEvent` packets (zero cheating hidden APIs, deterministic behavior).
```js
const BossPhaseSpec = {
  phaseId: 'p2_molten_surge', trigger: { hpRatioLte: 0.60, orElapsedSec: 95 },
  callout: { severity: 'CRITICAL', calloutKey: 'raid.boss.molten_ring', targetSquads: [0, 1, 2, 3] },
  telegraph: { id: 'tg_014', shape: 'ring', origin: 'boss', innerM: 6, outerM: 18, resolvesInMs: 2800, safeZoneHint: 'inner_or_far' },
  disabledIfPartBroken: 'dorsal_vent'
};
// Submitted via NetworkRuntime.submitCommand('raid.order', payload) by Commander or Squad Leader:
const RaidCommanderOrder = { targetSquads: [1, 2], stance: 'HOLD_FLAG', tacticalFlagPos: [48, 0, -12], focusTargetId: 'add_shaman_02' };
```

### 4.4 Mixed Human + AI Companion Execution & Performance Rules
Recruited NPC companions (hired at `party_recruitment_board` or guild halls) fill any empty squad slot seamlessly without requiring 24 human peers:
- **Priority Stack (evaluated at `10 Hz` on Host)**:
  1. **Survival & Telegraph Compliance**: If inside an active `TelegraphHazard`, compute shortest exit vector (`spread` pushes `>= 4.5m` from allies; `stack` moves onto marked anchor; `tether` stretches/passes per mechanic tag). Respect `squad.tacticalFlagPos` when safe.
  2. **Role Utility Loops**:
     - `TANK`: Hold main boss facing `180°` away from raid; auto-taunt-swap with Off-Tank when tank-buster vulnerability stacks reach `>= 2`; intercept loose adds targeting `HEALER`.
     - `HEALER`: Priority triage — `Tank < 45% HP` → `Cleanse lethal debuff` → `Squad AoE heal (>=3 allies < 75%)` → `Spot heal lowest` → `Resurrect fallen` → `Mana-safe filler attack`.
     - `CC / SUPPORT`: Interrupt boss/add casts matching `interruptible && priority >= HIGH`, maintain raid haste/mitigation buffs, restore healer mana on `< 35%`, kite/root loose adds.
     - `DPS`: Follow `squad.focusTargetId`, prioritize breakable boss parts during exposed windows, throttle burst if `myThreat / mainTankThreat > 0.85` (never unintentionally rip aggro off a human or AI tank).
- **Network & WebGL2 Budget (24 Members + Boss + Adds)**:
  - Host runs all companion/monster AI and `CombatService` adjudication; replicates only changed slots via `PeerSyncFrame` (`position` quantized, `yaw`, `hp`, `animIntent` uint8 enum, `telegraphId`) at `15 Hz` (remote non-local squads at `10 Hz`) to stay comfortably within 60fps WebGL2 and LAN/Tauri bandwidth limits.
