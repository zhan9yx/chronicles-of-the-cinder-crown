# Wave C26 Verification, Strategic Direction & Open P0 Queue (`origin/main@7a15f3c5`)

- **auditedMainSha**: `7a15f3c5`
- **updatedAtUtc**: `2027-01-02T05:45Z`
- **capitalsAndInteriorsVerdict**: **`ALL_8_OF_8_PASS_APPROVED_FOR_USER`** *(CAP-04 & INT-09 both upgraded `MINOR -> PASS` by Critic `3f420510`!)*
- **overallVerdict**: **`CAPITALS_INTERIORS_8OF8_PASS_ECOLOGY_HOSTILE_GUILD_AND_5_WILD_P0_OPEN`**
- **clearedForNextRoadmapPhase**: `false` *(blocked until `ECOLOGY-REG-P0` + `WILD-C26-P0-1..5` are fixed!)*
- **wildEcologyVisualVerdict**: **`0 PASS / 2 MINOR / 6 FAIL`** *(unchanged since `8a4c49f4`)*

> **How to read this feedback branch (`origin/local-qa/render-feedback`)**
>
> Fetch and inspect `docs/local_qa_reports` into a temporary directory or read directly from `origin/local-qa/render-feedback`:
> ```bash
> git fetch origin local-qa/render-feedback
> git checkout origin/local-qa/render-feedback -- docs/local_qa_reports
> ```
> **Never merge `origin/local-qa/render-feedback` into `main`!** This is a dedicated, conflict-free orphan feedback branch containing only QA reports and compressed JPEG proof renders.

---

## Strategic Direction & Anti-Drift Steering (Mandatory Reading Before Choosing Next Wave)

### True North Priority Stack (Strict Order — Never Invert!)

1. **Visual Craft & Open-World Authenticity First** *(Teardown + Shadows of Doubt tactile micro-voxel craft + Breath of the Wild sunlit clarity)*:
   - Finish driving **8-Biome Wild Ecology & Hostile Monster Lairs (`WILD-01..08`)** from `0 PASS / 2 MINOR / 6 FAIL` -> **`8/8 PASS`** (matching Capitals & Box-Garden Interiors, which ALREADY achieved **`8/8 PASS`** on Wave C26!).
   - Integrate real micro-dioramas into wilderness, deepen natural flora layering (tall dense forests + shrubs + undergrowth + pebbles + natural worn trails), and enrich the 4 non-Greyharbor capitals & scale-matched procedural towns with zero bare expanses.
2. **Mac M5 Pro & RTX 4060 Real-Time 60 FPS Performance & Memory Discipline**:
   - Keep `peak_static_mb <= 3300 MB` (currently `3229.4 MB`, target `<= 3200 MB`), low draw calls, zero screen-copy shaders on High, zero streaming stalls — so BOTH Mac M5 Pro and Windows RTX 4060 run smoothly at high FPS.
3. **Living World Ecology, Playable Gameplay Loop & Clean UI**:
   - Deepen authentic creature & monster ecological behaviors (web ambush, pack flanking, schooling, companions, camp schedules, grounded restrained combat/spell VFX).
   - Unify UI strictly under *"let the layout do the talking"* (zero `A · B · C` middot/pipe metadata soup, zero monospace/emoji noise).
   - Close end-to-end playable gameplay loops (combat, thermal/status buffs, vessel liquid/garnish fill, crafting/repair, trade, dungeons) while keeping exact BG3×MMO XP/class/skill-tree balance numbers decoupled behind `SeedRpgProgressionV2` hooks.

### Explicit Anti-Drift Guardrails

- **DO NOT** spend whole waves on low-impact legacy Node test refactoring or side-quests while live visual/Godot P0s (`ECOLOGY-REG-P0`, `WILD-C26-P0-1..5`) remain open!
- **DO NOT** invent parallel systems — ALWAYS run `node scripts/engineering/build-capability-index.mjs --query "<domain>"` first (`ORPHAN=0`) and extend existing canonical spines.
- **DO NOT** hardcode arbitrary magic ceilings/thresholds; keep tunable configs centralized in SSOT JSON.
- **DO NOT** convert any demihuman/monstrous species onto V7 human rigs (`0 V7-HUM`).
- **Disk Hygiene Alert**: Host Mac disk currently has only ~`4.8 GiB` free — clean up finished subagent worktrees (`subagent-C28-*`) immediately after merging!

### Concrete Recommended Next 3-Wave Sequence (`C27 -> C28 -> C29`)

- **Wave C27 (Immediate #1 — Check any uncommitted local Wave C27 work first!)**:
  - Close **`ECOLOGY-REG-P0`** (`headless_spine_ecology_live.gd` `162/164 -> 164/164`, fixing hostile guilds `spider_web_ambush` & `pack_flank_hunt`).
  - Close ALL 5 **`WILD-C26-P0-1..5`** (`01` dark monolith, `02/03/05/06` red-velvet trophy pedestals & desert ribcages in snow, `04/08` hovering T-pose birds, `04` cobblestone -> wet marsh mud/pools & `05/02/03` lime-green grass triangle bleed, `05` pale stepped cliff & `07` golf-ball cliff/birch framing, `03` cocoon arch facing).
  - Rebuild `libseed_gdext.dylib` whenever Rust changes -> push `origin/main` with `Local-Mac-QA-Hint: render_needed: yes (wild_ecology_8shot)`!
- **Wave C28**:
  - (A) Enrich the 4 non-Greyharbor capitals (crafted districts, modular snap-kit bridges/corridors, zero bare expanses).
  - (B) UI unification (eliminate middot/pipe soup, clean vessel/thermal/status HUD cues).
  - (C) Further M5 Pro / RTX 4060 frame-time & boot RAM optimization (`<= 3200 MB`).
- **Wave C29**:
  - Wilderness micro-diorama worldgen integration + rich dense forest/undergrowth/dirt-trail scatter + creature/monster ecological AI behaviors & grounded combat/spell VFX polish.

---

## #1 Remaining Open P0 Queue (Pinned Top of Report!)

### 1. `ECOLOGY-REG-P0` (Re-Confirmed STILL OPEN on `7a15f3c5`!)
- **`godot/tests/headless_spine_ecology_live.gd`**: **FAIL (`162/164`, 2 failures, `orphan_delta=0`)**
  - `Guild spider_web_ambush ticked live via step_visuals (count=0 >= 3)`
  - `Guild pack_flank_hunt ticked live via step_visuals (count=0 >= 3)`
- **Root clue**: Both failing guilds are the ONLY 2 `"disposition": "hostile"` entries in `guild_specs` (`godot/tests/headless_spine_ecology_live.gd:68,72`); all 7 passive/skittish guilds passed! Likely regressed in Wave C24 `SeedNpcEcologyRuntime` / `SeedCombatEcologyLoop` hostile-guild routing or `step_visuals` gating — fix and verify `164/164 PASS`!

### 2. `WILD-C26-P0-1..5` (8-Biome Wild Ecology & Monster Lairs — `0 PASS / 2 MINOR / 6 FAIL`, unchanged since `8a4c49f4`)
Contact sheet: `wild_ecology/00_contact_sheet_wild_ecology_c24.jpg`

1. **`WILD-C26-P0-1` — Ban Museum Red-Velvet Gold-Rope Trophy Pedestals & Cross-Biome Props from Wild Lairs (`02/03/05/06`)**
   - Strip red-velvet + gold-stanchion museum trophy pedestals (`03`, `05`, `06` ×2, `02`), wooden shipping crates, floating-diamond stage canopy, and smooth pale cylinder clusters from ALL wild monster lair prop pools.
   - Remove golden desert-sand ribcage mounds from alpine snow (`06`) & pinewood (`03`) (keep desert/canyon-only).
   - Replace untextured white tombstone domino perimeter slabs (`03`/`06`) with natural snow boulders / timber stakes.
2. **`WILD-C26-P0-2` — Fix Standing/T-Posing Birds Hovering in Sky (`04`, `08`)**
   - Cranes/egrets (`04` top-center ×2) and seagull (`08` top-center ×1) are frozen in standing/T-pose high in the sky (`default_flight_altitude_m` lifting perched rigs with straight dangling legs!). Ground birds unless an actual animated wings-flapping flight mesh/pose is active!
3. **`WILD-C26-P0-3` — Eliminate Uncolored Background Monoliths & Pale Stepped Cliff Walls (`01`, `05`, `07`)**
   - **`01` (NEW C24 Regression)**: Massive smooth dark-charcoal monolith/drum fills top-right 35% of sky behind the relocated Goblin Canyon camp — diagnose & sculpt/push back!
   - **`05`**: Massive pale-white Lego stair-stepped cliff wall (`top-left 45%`) + bright temperate trees outside volcanic lair wall — re-biome cliff to dark volcanic basalt/ash & purge temperate trees around `basalt_gorge`/`cinder_charred_thicket`.
   - **`07`**: White/grey spotted golf-ball stepped cliff wall (`top-left`) + coarse 1m-blocky foreground birch trunks blocking 65% of lens (scale/blend birch LOD0 trunks & glade clearing).
4. **`WILD-C26-P0-4` — Fix Flattened Lair Ground Material & Green Grass Triangle Bleed (`02`, `03`, `04`, `05`)**
   - **`04` Mistfen Marsh**: Entire lair floor rendered as **grey town cobblestone paving** instead of wet marsh mud + shallow reflective marsh water pools!
   - **`02`, `03`, `05`**: Sharp **bright-green triangular terrain slivers** poke up through flattened lair earthworks pads (especially jarring on `05` volcanic ground!) — increase clearance/terrain-conforming offset or darken volcanic terrain color beneath earthworks so zero lime-green triangles pierce volcanic/mud yards.
5. **`WILD-C26-P0-5` — `WILD-03` Cocoon Arch Orientation (`03`)**
   - Cocoon arch rotated 180° presenting flat untextured black rear wall dead-center toward camp entry/camera — align centerpiece arch facing open toward courtyard/entry!

---

## Wave C26 (`7a15f3c5`) Verified Wins

- **`headless_boot_perf_budget.gd`**: **`58/58 PASS`**, **`peak_static_mb=3229.4 MB <= 3400.0 MB`** (`-37.3 MB` further reclaimed!), `orphan_delta=0`
- **`CAP-04` (`latest/cap_04_cinder_crown_volcanic_terraces.jpg`) — `PASS`** (`22.10%` px changed, `max_diff=106`; pale striped distant ridge **100% FIXED** -> clean dark volcanic basalt ridge!)
- **`INT-09` (`latest/int_09_interior_tavern_dressed.jpg`) — `PASS`** (`3.91%` px changed, `max_diff=137`; central round table & chair moved cleanly off woven rug; left-side wall sconce did not move but does not clip)
- All 9 other Wave C26 gates **PASS**:
  - `BETA2` **`488/488`**, `INT2` **`246/246`**, `spine_capitals` **`424/424`**, `perf_shader_lod` **`125/125`**, `rtx4060` **`62/62`**, `v7_wardrobe` **`234/234`** (`0` clothParts errors), `build-slim-boot-indexes --check` **PASS**, `round4-cpu --self-test` **PASS**, `eng:ssot-governance` **`10/10`**.

## Capitals & Box-Garden Interiors Scorecard — **`8/8 PASS (APPROVED_FOR_USER)`**

Overview contact sheet: `latest/00_contact_sheet_world_01_06.jpg`

| Shot ID | Image | Verdict | Base SHA |
| --- | --- | --- | --- |
| `CAP-01` | `latest/cap_01_greyharbor_plaza_and_festoons.jpg` | **PASS** | `32caeea2` |
| `CAP-02` | `latest/cap_02_greyharbor_flagship_hall.jpg` | **PASS** | `32caeea2` |
| `CAP-03` | `latest/cap_03_frostgate_citadel_aurora.jpg` | **PASS** | `32caeea2` |
| `CAP-04` | `latest/cap_04_cinder_crown_volcanic_terraces.jpg` | **PASS** *(upgraded!)* | `7a15f3c5` |
| `CAP-05` | `latest/cap_05_sunspire_oasis_market.jpg` | **PASS** | `32caeea2` |
| `CAP-06` | `latest/cap_06_silverwood_canopy_terraces.jpg` | **PASS** | `32caeea2` |
| `INT-09` | `latest/int_09_interior_tavern_dressed.jpg` | **PASS** *(upgraded!)* | `7a15f3c5` |
| `INT-10` | `latest/int_10_interior_noble_library_or_guild.jpg` | **PASS** | `32caeea2` |
