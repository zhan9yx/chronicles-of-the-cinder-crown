# Architecture Research 02: Dual-Mode Hybrid Combat, 1P/3P Camera Switching & Living NPC AI

**Target Project**: *Chronicles of the Cinder Crown* (`烬冠之门`) — JS + Three.js + WebGL2 + Tauri (macOS Apple Silicon & Windows PC)  
**Scope**: Implementation-ready architecture extending existing contracts (`src/contracts/Combat.d.ts`, `src/contracts/Rig.d.ts`, `src/combat/*`, `src/controllers/CameraOrbitController.js`, `src/physics/CameraCollision.js`, `src/systems/HiddenAffinityAndNpcLifeAI.js`, `src/systems/InteractiveNpcDialogueDirector.js`, `docs/world_bible/07_factions_and_epistemic_boundaries.md`).

---

## 1. Dual-Mode Combat Engine: Real-Time Action + Tactical Turn-Based / Active-Pause

### 1.1 Reference Paradigm Synthesis

| Reference Title | Core Mechanism | Strength to Adopt | Pitfall to Avoid |
| --- | --- | --- | --- |
| **Pathfinder: WotR** | Toggleable RTwP ↔ Turn-Based sharing one 6s round math core | Mid-encounter mode toggle with zero stat/skill duplication | Stiff tabletop auto-attacks in real-time; weak spatial dodge feel |
| **FF7 Remake** | Direct real-time action builds ATB; command menu dilates time (~90%) | Active-Pause slow-mo (`timeScale = 0.05`) bridges action and party tactics | Basic attacks feeling weightless solely as gauge fillers |
| **Monster Hunter / Witcher 3** | Commitment frames (windup/active/recovery), i-frame dodge, part-break & stagger | Readable boss telegraphs, poise/part breaks, cancel windows | Unplayable party micromanagement without pause/tactical mode |
| **Baldur's Gate 3** | Discrete AP / Bonus / Reaction economy, AoE previews, elemental surfaces | High-clarity tactical previews, interrupt reactions, surface combos | Slow pacing on trivial trash encounters |
| **Metaphor: ReFantazio** | Real-time field strike stuns or deletes weak foes before Squad Turn-Based | Action-earned Stagger transfers cleanly as Initiative/Advantage | Hard arena reload breaking 3D spatial continuity |

**Cinder Crown Synthesis**: One **continuous 3D world** and one **authoritative `CombatActionPipeline`**, exposed through three player-selectable clock lenses: **Real-Time Action (`REALTIME`)**, **Active-Pause Tactical (`ACTIVE_PAUSE`, `timeScale = 0.05`)**, and **Strict Turn-Based (`TURN_BASED`, `timeScale = 0.0` while selecting, `1.0–2.5` while resolving)**.

### 1.2 Single Shared Combat Core (`CombatActionPipeline`)

Every combatant (player, party companion, living NPC, monster, boss) executes actions through ONE unified pipeline so all **31+ creature animation states** (`CreatureSculptFactory.animateCreature` / `CreatureAssetMeta.animateStates`) and all **10+ `attackType` categories** (`melee_weapon`, `ranged_weapon`, `melee_spell`, `ranged_spell`, `multi_ray`, `save`, `zone`, `heal`, `buff`/`self_buff`, `melee_smite`, `mobility`, `teleport`, `reaction_counter`, `reaction_mitigation`) share identical animation timing, VFX, resource consumption, and rule adjudication.

```text
Input Layer (WASD/Mouse OR Tactical Ring/Queue)
       │
       ▼  1. Validate & Reserve (CombatService: resources, range/LOS, AP or cooldown)
[ ActionTimeline Instance ]  ──►  Phase 1: WINDUP / TELEGRAPH  (decal + cancelable? + interrupt window)
                                  Phase 2: ACTIVE HITFRAME     (hitbox/projectile/ray/AoE -> CombatService adjudicate)
                                  Phase 3: RECOVERY / CANCEL   (combo chain / dodge cancel / turn handoff)
       │
       ▼  2. Emit Idempotent Domain Events (CombatPresentationDirector: 11 COMBAT_EVENT_TYPES + local hitstop)
Shared Combat State (HP, Stamina, Mana/Slots, Cooldowns, Poise/Stagger, Part-Break HP, Threat, Surfaces, Conditions)
```

```ts
export type CombatClockMode = 'REALTIME' | 'ACTIVE_PAUSE' | 'TURN_BASED';

export interface ActionTimelineSpec {
  actionId: string;
  attackType:
    | 'melee_weapon' | 'ranged_weapon' | 'melee_spell' | 'ranged_spell' | 'multi_ray'
    | 'save' | 'zone' | 'heal' | 'buff' | 'self_buff' | 'melee_smite'
    | 'mobility' | 'teleport' | 'reaction_counter' | 'reaction_mitigation';
  animState: string;               // Maps directly to CreatureSculptFactory / humanoid clip
  windupMs: number;                // Telegraph decal + parry/counterspell window
  activeMs: number;                // Hurtbox sweep, projectile spawn, or save/AoE resolution
  recoveryMs: number;              // End-lag; tail supports combo/dodge cancel
  cancelWindowStartMs?: number;    // Real-time combo/dodge cancel offset inside recovery
  hitstopMs: number;               // Local actor + VFX only (never stalls main loop/input)
  telegraphShape?: { kind: 'cone' | 'circle' | 'line' | 'ring'; radiusM: number; angleDeg?: number };
  costs: {
    stamina?: number; mana?: number; spellSlotLevel?: number; cooldownSec?: number;
    turnCost: 'action' | 'bonus' | 'reaction' | 'free'; // Consumed in TURN_BASED; mapped to stamina/CD in REALTIME
  };
  impact: { poiseDamage: number; partBreakMult: number; threatMult: number; surfaceTag?: string };
}
```

**Core Invariants**:
1. **Single Authoritative Adjudication**: Extend `CombatService` (`src/contracts/Combat.d.ts`) so `hitConfirmed` / `saveResolved` is evaluated *exactly at* the `ACTIVE` phase timestamp (never prematurely on button press, and never twice—guarded by `eventId` idempotency in `CombatPresentationDirector.js`).
2. **Real-Time Hitboxes vs Turn-Based Rolls**: Both resolve through the same `CombatDamageResolver`. In `REALTIME`, spatial hitbox/hurtbox intersection (or projectile collision) confirms geometric contact; evasion uses real-time **dodge i-frames (`0–280ms`)** and **guard/parry frames (`0–180ms` perfect parry)** while armor/stats govern damage mitigation and crit/glancing formulas. In `TURN_BASED`, the committed animation moves/aims the actor along the validated `TacticalPathPreview`, then resolves d20 attack/save rolls at the exact `ACTIVE` frame—playing `dodge`, `shield_blocked`, or `hitConfirmed` natively.
3. **Shared Gauges Across Modes**: Stamina, Mana/Spell Slots, Cooldowns, Threat/Aggro table, Status Effects (`ConditionDelta`), Elemental Surfaces (`MAX_ELEMENTAL_CHAIN_DEPTH = 3`), **Poise/Stagger gauge**, and **Monster Part-Break HP** (head/horn, tail, wings, carapace) persist 1:1 when switching modes.

### 1.3 Mode Execution Rules & Seamless Mid-Encounter Switching

| Dimension | `REALTIME` (Action Mode) | `ACTIVE_PAUSE` (Tactical Slow-Mo) | `TURN_BASED` (D&D Tactical Mode) |
| --- | --- | --- | --- |
| **Simulation Clock** | `timeScale = 1.0` continuous | `timeScale = 0.05` while command wheel/target open | `timeScale = 0.0` during planning; `1.0–2.5` while `ActionTimeline` runs |
| **Player Input** | Direct WASD, LMB/RMB combo, Space dodge/i-frames, Shift guard/parry, `1–6` skills | Freeze/slow world, issue orders & AoE placements to player + companions, resume | Initiative queue, click-to-move (`TacticalPathPreview`), AP/Bonus/Reaction spend |
| **Telegraphs & Defense** | Ground/air danger zones during `windupMs`; manual dodge/parry/block | Pause mid-telegraph to assign counterspell/taunt/reposition | AoE preview ring before commit; `ReactionResolver` popup on triggers |
| **Companion AI** | Autonomous Utility/Gambit AI (respects threat, positioning, heal thresholds) | Player overrides queued command; resumes Gambit AI after execution | Full manual party control (or per-companion Auto-Tactics toggle) |
| **Resource Conversion** | `turnCost = action/bonus` maps to stamina + animation commitment + `cooldownSec` | Same as active mode; queuing reserves resource immediately | 1 Action + 1 Bonus + 1 Reaction + Move budget per 6s round; `cooldownSec` ticks `-6s/round` |

**Mid-Combat Toggle Handshake (`Tab` / `T` or Tactical Wheel Hold)**:
- **`REALTIME` → `TURN_BASED`**: Snapshot all active `ActionTimeline` states. Any actor mid-`WINDUP` keeps its windup progress and receives an Initiative bonus proportional to remaining windup (`+0..+6`); stunned/staggered enemies lose their first round's Action. Ongoing cooldowns convert via `roundsRemaining = Math.ceil(cooldownSec / 6)`.
- **`TURN_BASED` → `REALTIME`**: Flush the current active `ActionTimeline` to completion, convert remaining round cooldowns via `cooldownSec = roundsRemaining * 6`, convert partial round buffs via `durationSec = durationRounds * 6`, and immediately unlock direct WASD/camera control without camera cuts.

### 1.4 Multi-Universe Skill Framework (Beyond Strict D&D 5e)

Extend `CombatActionRegistry.js` with a composable `skillDomain` taxonomy so martial, magical, cross-class, isekai, and raid abilities all compile into `ActionTimelineSpec`:

1. **Weapon Arts & Martial Stances** (MH / FFXIV): Each weapon family defines 3-hit light/heavy combo graphs (`cancelWindowStartMs` chaining), a **Stance Gauge** (e.g., Greatsword *Charge*, Katana *Iaido Spirit*, Shield *Bastion*), Guard-Points (active block frames inside windup), and Part-Break multipliers (`partBreakMult: 1.5–2.5`).
2. **Elemental & Runic Magic**: Supports both Vancian **Spell Slots** (high-impact D&D rituals/spells) and regenerating **Runic Mana** (cantrips, directional bolts, chanted zones). Spells tag `element` + `surfaceTag` (`oil`, `water`, `frost`, `cinder`, `miasma`) to trigger deterministic elemental reactions across both modes.
3. **Class / Job Synergies**: Dual-Job slot (`PrimaryJob` + `SubJob`) emits passive modifiers and **Synergy Triggers** (e.g., *Ranger Mark* + *Runesmith Detonate*, *Paladin Aegis* + *Bardic Resonance* from `BardicMusicAndInstruments3D.js`) evaluated via pure hooks on `CombatEvent`.
4. **Unique Isekai / World-Seed Skills**: Non-standard RPG skills gated by world provenance or Deep-Well progression—e.g., *Appraisal* (reveals enemy part-break weaknesses & hidden drops), *Cinder-Crown Anomaly* (brief localized time-dilation bubble), *Field Alchemy / Forge-Temp* (mid-battle blade coating or trap deployment).
5. **Guard / Counter / Dodge & Raid Team Combos**:
   - *Perfect Parry / Just-Dodge* in `REALTIME` (or *Riposte / Counterspell* via `ReactionResolver` in `TURN_BASED`) fills a shared **Party Link Gauge**.
   - **Raid Team Combos (2–4 Actors)**: When Link Gauge >= 100% and participating allies are within range/un-incapacitated, executing a Combo Starter launches a synchronized multi-actor `ActionTimeline` (sequential windup tags → shared peak hitframe → massive stagger & part-break bonus).

---

## 2. Seamless 1st-Person ↔ 3rd-Person Camera & Action Control Switching

### 2.1 Camera Perspective State Machine & Transition Math

Extend `CameraOrbitController.js` (keeping `dampScalar`, `normalizeWheelDelta`, `getHorizontalBasis`, and `CAMERA_PROFILE_NAMES`) and `CameraCollision.js` (near-plane bounding-sphere sweep + 4-corner guard) with a unified `PerspectiveRig`:

```text
          scroll in (<0.65m) or [V]
[ THIRD_PERSON_FREE ] ──────────────────► [ TRANSITION_3P_TO_1P (220ms) ] ──► [ FIRST_PERSON ]
    │           ▲                                                                    │
    │ Lock-On   │ Release                 scroll out (>0.95m) or [V]                 │
    ▼           │                         ◄── [ TRANSITION_1P_TO_3P (220ms) ] ◄──────┘
[ THIRD_PERSON_LOCKON ]
    │ (all 3P/1P states cleanly push/pop onto profile stack for TACTICAL_OVERHEAD & DIALOGUE_OTS)
```

**Concrete Transition & Framing Equations**:
- **Hysteresis Scroll Switching**: `V` toggles immediately between `FIRST_PERSON` and saved 3P `idealDistance` (default `3.8m`). Mouse wheel adjusts `idealDistance` continuously; crossing `< 0.65m` triggers `TRANSITION_3P_TO_1P`, while scrolling out from 1P requires cumulative delta equivalent to `> 0.95m` to trigger `TRANSITION_1P_TO_3P` (eliminates boundary jitter).
- **Eye-Bone Anchor (1P)**: Sample world position of canonical `head` bone (`src/contracts/Rig.d.ts`) plus local forward offset `+0.06m` (clears brow/helmet visor). To prevent voxel-stride motion sickness, apply exponential vertical damping (`tauY = 0.06s`) on `anchor.y` while keeping XZ rigidly locked to the capsule/neck pivot, and blend out procedural head-bob to <= `0.015m` (configurable to `0` via accessibility flag).
- **Dynamic Near Plane & FOV Blend**: Parameterized by normalized blend factor `u ∈ [0, 1]` (`0 = 3P`, `1 = 1P`, cubic smoothstep over `220ms`):
  - `camera.near = lerp(0.15, 0.04, u)` — tight near plane in 1P stops weapons/doors from clipping, while `0.15m` in 3P preserves 24-bit WebGL2 depth precision across vistas (avoiding far-terrain Z-fighting). Call `camera.updateProjectionMatrix()` only when `|Δnear| > 1e-4 || |Δfov| > 1e-3`.
  - `camera.fov = lerp(60, 74, u)` (wider horizontal peripheral awareness in 1P; user-adjustable `68°–90°`).
- **3P Spring-Arm Collision (`CameraCollision.js`)**: Sweep sphere of radius `cameraRadius = hypot(halfW, halfH) + 0.03` from shoulder pivot (`pelvis + (0.35 right, 1.55 up)`) to ideal orbit point. Retract **instantaneously** on wall hit (`safeDistance = max(0, hit.distance - 0.08)`), recover smoothly outward via `dampScalar(..., recoveryTau = 0.20, dt)`.

### 2.2 Three.js Rig, Layer & Viewmodel Adaptation

Never use `headMesh.visible = false` in 1P—Three.js skips invisible meshes during shadow-map passes, creating a headless player shadow. Instead, partition meshes via **Three.js `Layers`**:

| Layer Bit | Contents | Main Camera (3P) | Main Camera (1P) | Shadow Lights (Dir/Spot) |
| --- | --- | --- | --- | --- |
| `0` (`LAYER_WORLD`) | Terrain, buildings, NPCs, player torso/limbs, world props | Enabled | Enabled | Enabled |
| `1` (`LAYER_PLAYER_HEAD_3P`) | Player `head`, hair, helmet, neck-scarf, cloak collar | Enabled | **Disabled** | **Enabled** (full shadow!) |
| `2` (`LAYER_VIEWMODEL_1P`) | Dedicated 1P arms + equipped weapons/tools/shield | Disabled | Enabled | Disabled |

- **1P Visual Modes (Config-Selectable)**:
  - *Recommended Default (Hybrid Full-Body + Dedicated 1P Arms)*: Disable Layer `1` and world-rig `upperArm/forearm/hand` meshes in 1P while keeping player torso/legs on Layer `0` shifted `-0.12m` backward along view-forward (looking down shows boots and armor!). Attach a dedicated 1P arm+weapon rig on Layer `2` using the canonical socket contract `W_item = W_bone * L_socket * L_grip^-1` (`grip.L` / `grip.R`).
  - *Weapon-Wall Anti-Clip*: Render Layer `2` in a second lightweight pass with `renderer.clearDepth()` after the main opaque+transparent pass (sharing scene lights, `near = 0.02`, `far = 4.0`). Weapons never poke through micro-voxel tavern walls.

### 2.3 Action Controls, Aiming & Tight-Interior Anti-Nausea

| Aspect | 1st-Person (`FIRST_PERSON`) | 3rd-Person (`THIRD_PERSON_FREE` / `LOCKON`) |
| --- | --- | --- |
| **Pointer & Steering** | Pointer-lock mouse directly drives camera & character `yaw`; WASD is strafe/forward relative to view | Pointer-lock (action) or RMB-drag (explore); WASD moves along `getHorizontalBasis`; actor turns toward movement or attack vector |
| **Aiming & Targeting** | Center crosshair raycast (`maxRange` by weapon/spell); projectiles spawn at `grip` socket and converge on raycast hitpoint (clamped `>= 2.5m` to prevent extreme side-angle skew) | Soft-target cone (`±28°`, `10m`) highlights best foe; `MMB`/`Tab` toggles **Hard Lock-On** (`THIRD_PERSON_LOCKON`) keeping player in lower-left/center third and target in upper-center |
| **Melee & Guard** | Directional melee swing arc aligned to view yaw + pitch; shield raises into lower-left Layer 2 frame | Auto-pivot toward soft/locked target during `windupMs` (first 40% of windup, then committed) |

**Tight-Interior Auto-Adjust Without Nausea**:
- Cast 4 upward/lateral whisker probes (`1.4m`) around the player inside buildings/dungeons. When `safeDistance` compresses below `1.15m` for `> 0.30s`, smoothly reduce shoulder horizontal offset (`0.35m → 0.12m`) and clamp pitch to `[-35°, +55°]`.
- If `safeDistance < 0.75m` (backed straight against a wall), **dither/fade player body opacity smoothly** (`alpha = clamp((d - 0.35) / 0.40, 0.0, 1.0)` via material `opacity` or screen-door dither) rather than violently snapping into 1P mode (which causes disorientation). Auto-switching to 1P in tight interiors remains an opt-in user setting (`autoFirstPersonIndoors: false` by default).

---

## 3. Two-Tier Living NPC Architecture & Local Quantized LLM Evaluation

### 3.1 Universal Living Actor Contract (`LivingNpcActor`)

**Zero "Cardboard Cutout" Invariant**: Every humanoid NPC—from a Greysail dock porter to a Crown Magistrate—implements the same 4 interaction surfaces backed by a single entity ID:

```ts
export interface LivingNpcActor {
  actorId: string;
  tier: 1 | 2;
  epistemicLayer: 'L1' | 'L2' | 'L3'; // Strict ceiling from 07_factions_and_epistemic_boundaries.md (L4 forbidden)
  factionId: string;                  // e.g. kingdom_greyharbor_south | commonwealth_copperanvil
  disposition: {
    stance: 'ALLY' | 'FRIENDLY' | 'NEUTRAL' | 'WARY' | 'HOSTILE' | 'SURRENDERED';
    bountyWitnessRadiusM: number;     // Triggers faction guard response & bounty ledger on assault/theft
    hiddenBondKey: string;            // Private WeakMap handle in HiddenAffinityEngine (0 numeric UI exposure)
  };
  combat: {
    buildPresetId: string;            // Archetype loadout + skill list wired into CombatActionPipeline
    courage: number;                  // Controls flee vs fight-to-knockout vs call-guards
    essentialPolicy: 'MORTAL' | 'KNOCKOUT_ONLY'; // Quest-critical Tier 2 NPCs knock out & remember grudge
  };
  trade: {
    enabled: boolean;                 // Even non-merchants expose pocket barter / carry inventory
    stockTableId: string;
    pricePolicy: 'SILENT_ROUNDING';   // HiddenAffinityEngine 3–16% silent round-down; zero UI discount badges
  };
  dialogue: {
    personaId: string;
    directorMode: 'TEMPLATE_6CHIP' | 'BRANCHED_QUEST_TREE';
    workPauseAnchor: boolean;         // Uses InteractiveNpcDialogueDirector work-pause & 4-candidate camera
  };
  recruitment: {
    recruitableAs: ('NONE' | 'SHOP_HIRELING' | 'COMBAT_COMPANION')[];
    gambitProfileId: string;          // Utility AI combat role (vanguard/skirmisher/healer/caster)
    upkeepCopperPerDay: number;       // Waived or lowered organically at deep hidden bond
  };
}
```

**Dynamic Hostility & World Consequence Loop**: Attacking, pickpocketing, or trespassing against *any* NPC updates `HiddenAffinityEngine` (grudge memory), flips `stance → HOSTILE` (or `FLEE` if low courage), propagates a witness event (`bountyWitnessRadiusM = 18m`) to nearby guards/faction peers, and spawns them straight into `CombatActionPipeline` with their real inventory and combat build. Defeating a `KNOCKOUT_ONLY` quest NPC avoids soft-locking main storylines while recording severe relational fallout (refused services, bounty, altered quest branch).

### 3.2 Two-Tier Depth & Dynamic Tier Promotion

| Dimension | Tier 1: Ambient / Procedural Citizens & Adventurers | Tier 2: Story / Quest / Companion-Grade NPCs |
| --- | --- | --- |
| **Population & Memory Budget** | 200–1,000+ active/simulated per hub; ~1.5 KB state/actor | 40–120 authored key figures; ~8–16 KB state/actor |
| **Schedule & Life AI** | Twelve-Shichen + weather routine (`HiddenAffinityAndNpcLifeAI.js`), <3.2m street micro-chats spreading gossip | Custom schedule overrides + story-phase relocation + reaction hooks |
| **Epistemic Ceiling** | Strictly `L1` (street livelihood) or `L2` (guild/caravan craft) | Authored `L1`, `L2`, or `L3` (court/elder secrets); `L4` strictly banned |
| **Dialogue & Combat** | 5D context-aware openings + 6-chip stream (`InteractiveNpcDialogueDirector`), archetype combat preset | Multi-branch authored dialogue trees + story flags + bespoke combat skills & Raid Combo links |
| **Dynamic Promotion** | **Auto-promotes Tier 1 → Tier 2** when recruited into party/shop, gifted >= 3 memorable items, or involved in a player crime/rescue—persisting full history into save delta. | Always persisted in save delta with full flag/memory history. |

### 3.3 Honest Engineering Benchmark: Local Quantized Small LLM vs Deterministic Game AI

Target candidate models for local desktop sidecar: **Qwen2.5-3B / Qwen3-4B (Q4_K_M)** or **Llama-3.2-3B-Instruct (Q4_K_M)** via `llama.cpp` (`llama-server` / Ollama) or Apple `MLX`.

| Metric / Platform | Deterministic Game AI (Utility/GOAP + Memory + 5D Dialogue) | Local 3B–4B Q4_K_M on Apple Silicon (M1–M4, 16–32 GB) | Local 3B–4B Q4_K_M on Windows PC (RTX 3060/4060 8 GB) | Local 3B–4B Q4_K_M on Windows PC (CPU-Only / iGPU, 16 GB) |
| --- | --- | --- | --- | --- |
| **Disk / Bundle Size** | **< 2 MB** (JSON/JS) | +2.0–2.6 GB weights + runtime | +2.0–2.6 GB weights + ~350 MB CUDA DLLs | +2.0–2.6 GB weights + ~25 MB CPU bin |
| **Runtime RAM / VRAM** | **< 15 MB** total | **2.8–4.0 GB** unified RAM (weights + KV) | **2.6–3.8 GB** VRAM (competes with WebGL2!) | **3.0–4.2 GB** system RAM |
| **Throughput (Decode)** | Instant (**0 ms**) | **70–140 tok/s** (M1–M4 Base/Pro, Metal/MLX) | **90–180 tok/s** (`-ngl 99`) | **15–35 tok/s** (DDR4/DDR5 bandwidth bound) |
| **60-Token Reply Latency** | **< 1 ms** (60 FPS locked) | **0.5–1.1 s** (incl. 500-tok prefill) | **0.4–0.9 s** | **2.2–4.8 s** (feels sluggish in RPG flow) |
| **3D Frame-Time Impact** | **0 ms** | Prefill bursts contend for Metal GPU/memory bandwidth -> 1–3 dropped frames if unthrottled | 3 GB VRAM pressure risks WebGL2 texture eviction on 6–8 GB cards | 100% multi-core CPU spike starves JS/Three.js main thread -> severe stutter |
| **Lore / State Integrity** | **100% deterministic** | High risk of epistemic leaks (`L1` villager citing `L3` geopolitics), quest-flag drift, tone break | Same hallucination risks | Same hallucination risks |

**Key Engineering Verdict**: Shipping a local LLM as a **required** core dependency will break low/mid-tier Windows laptops (CPU-only latency + 2.5 GB installer bloat + WebGL2 VRAM contention) and actively violates *Cinder Crown*'s strict Epistemic Boundary rules (`07_factions_and_epistemic_boundaries.md`) and zero-slop Chinese prose discipline unless tightly fenced.

### 3.4 Recommended Gold-Standard Hybrid Architecture (`LocalNpcLlmAdapter`)

1. **Tier-0 Mandatory Baseline (100% Offline, Always-On, Zero Latency)**:
   - **Behavior & Tactical AI**: Deterministic **Utility AI** (scoring shelter, trade, gossip, combat target/heal/flank) + lightweight **GOAP** for multi-step goals (e.g., *witness crime → alert guard → return to stall*).
   - **Social & Memory Layer**: Existing `HiddenAffinityEngine` (private WeakMap vector, concrete deeds, neighborhood word-of-mouth ripple) + `InteractiveNpcDialogueDirector` (5D context-aware openings + 6 voxel-icon chips + authored Tier 2 quest trees).
   - **Sole State Authority**: Deterministic systems **exclusively** mutate quest flags, inventory/prices, disposition/bounty, recruitment, and combat actions.
2. **Opt-In Pluggable Local LLM Sidecar (`LocalNpcLlmAdapter`)**:
   - Enabled only via user setting ("Experimental Local AI Flavor" — auto-connects to user's Ollama / `llama-server` / MLX endpoint on `http://127.0.0.1:<port>`, or optional on-demand GGUF download inside Tauri app data, **never bundled in base installer**).
   - **Strict Sandbox Contract**: LLM is restricted to two read-only creative assists: (a) rewriting/varying a deterministic opening or banter line within `<= 42` Chinese chars, and (b) mapping optional free-text player input to an **enum of validated deterministic intents** (`CASUAL_CHAT`, `ASK_RUMOR`, `BARTER`, `THREATEN`, `GIFT`, `RECRUIT`, `UNKNOWN`).
   - **Epistemic Firewall & GBNF Grammar**: Prompt is capped at `<= 550` tokens containing ONLY the speaker's allowed `epistemicLayer` fact slice, 2 recent `HiddenAffinityEngine` deed summaries, and negative rules (no numbers, no emojis, no out-of-layer lore). Output enforces JSON Schema / GBNF grammar.

```ts
export interface LocalNpcLlmRequest {
  actorId: string;
  epistemicLayer: 'L1' | 'L2' | 'L3';
  personaStyleTag: string;           // e.g. 'greyharbor_dockhand_blunt'
  allowedFacts: string[];            // Pre-filtered strictly to speaker's epistemicLayer (max 4)
  recentMemories: string[];          // 0-2 concrete deeds from HiddenAffinityEngine (no numbers!)
  sceneContext: { shichen: string; weather: string; venue: string; playerAttire?: string; pet?: string };
  deterministicFallbackLine: string; // Guaranteed instant line if LLM times out or fails validation
  playerFreeText?: string;
}

export interface LocalNpcLlmResponse {
  ok: boolean;
  source: 'LLM' | 'DETERMINISTIC_FALLBACK';
  lineZh: string;                    // Post-validated: <= 42 chars, 0 emoji, 0 forbidden L3/L4 terms
  classifiedIntent?: 'CASUAL_CHAT' | 'LOCAL_RUMORS' | 'TRADE_SERVICE' | 'GIFT_OFFERING' | 'INVITE_HIRELING' | 'RECRUIT_PARTY' | 'PROVOCATION' | 'UNKNOWN';
  latencyMs: number;
}
```

**Hard Runtime Guards**:
- **Timeouts**: `600 ms` TTFT abort, `1400 ms` total abort via `AbortController` → silently renders `deterministicFallbackLine` with zero UI stall.
- **GPU/Frame Circuit Breaker**: Pause LLM calls during active combat or whenever rolling 30-frame P95 exceeds `22 ms` (`< 45 FPS`); throttle background prefill threads (`--threads Math.max(2, cores / 2)`) on CPU-only machines.
- **Post-Generation Validator**: Reject and fall back instantly if output fails regex hygiene (emoji, digits/percentages, spaced middle-dots, `> 42` chars, or forbidden cross-layer keywords from `L3`/`L4` denylist).

---

## 4. Implementation Integration Roadmap for Astra Architect

1. **Combat Core (`src/combat/`)**: Extract `ActionTimelineRunner` and `CombatClockController` wrapping `CombatService`, `CombatActionRegistry`, `CombatPresentationDirector`, and `ReactionResolver`. Add `poise`, `partBreakHp`, and `skillDomain` fields to action & actor schemas; map all 31 creature `animateStates` to `windup/active/recovery` normalized timings.
2. **1P/3P Camera (`src/controllers/` + `src/physics/`)**: Add `FIRST_PERSON` & `THIRD_PERSON_LOCKON` profiles to `CameraOrbitController.js`, implement `PerspectiveRig` blend math (`near`, `fov`, hysteresis scroll + `V`), assign Three.js Layers `0/1/2` in character rig builder (`Rig.d.ts`), and add interior whisker-probe alpha fade to `CameraCollision.js`.
3. **Living NPCs (`src/systems/`)**: Introduce `LivingNpcActor` facade unifying `HiddenAffinityAndNpcLifeAI.js`, `InteractiveNpcDialogueDirector.js`, trade tables, party recruitment, and dynamic hostility/bounty handoff to `CombatActionPipeline`. Tag every NPC/lore fact with `epistemicLayer` (`L1–L3`).
4. **Optional LLM Sidecar (`src/narrative/` + Tauri Rust)**: Implement `LocalNpcLlmAdapter` behind a feature flag defaulting to `OFF`, with zero base-bundle weight, loopback HTTP health check, GBNF JSON constraints, epistemic denylist filter, and instant deterministic fallback.
