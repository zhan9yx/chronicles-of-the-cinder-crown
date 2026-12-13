# 《烬冠之门》三线并行工程分工与零冲突协作总纲（Three-Track Orchestration Plan）

> 基于主审计蓝图 [V19_DEEP_AUDIT_AND_REMEDIATION_PLAN.md](./V19_DEEP_AUDIT_AND_REMEDIATION_PLAN.md)（7,002 行 · 54 个工作包 · Wave 0 → Wave 5）
> 协作目标：**本地多 Neon Subagent + 现有 Gemini Web（Carbon × 10/轮）+ 新建 Gemini Web（Carbon × 10/轮）** 三条战线同时推进，**严格文件独占、零 Git 冲突、按闸门合入 `main`**。

---

## 一、核心原则：为什么必须先推 Wave 0，以及「素材库」如何真正与系统解耦

1. **所有三线共享同一冻结基线（Wave 0 提交）**：
   - `src/contracts/**`（17 份系统共享契约 + `AssetPackContract.d.ts` + `contract-lock.json`）一经冻结，三线在当期迭代内**禁止私自改契约字段**。
   - `scripts/engineering/**` 提供自动化门禁：`check-ownership.mjs`（检测越权修改）、`check-contracts.mjs`（契约完整性）、`validate-asset-packs.mjs`（Track C 素材合规质检）、`run-wp.mjs`（按包自测）。
2. **「素材库扩充 vs 系统重构」彻底解耦的硬约束**：
   - **目录硬隔离**：Track C（无限素材工厂）**严禁修改任何既有 `src/world/*.js`、`src/systems/*.js`、`src/ui/*.js`、`src/engine/*.js` 或 `src/main.js`**；全部新增对象构造与素材包严格落在 `src/content/packs/<domain>/...`，仅以**只读**方式继承 `src/registry/PolymorphicBaseClasses.js` 的 26 个多态基类并遵守 `src/contracts/AssetPackContract.d.ts`。
   - **性能红线**：所有新增素材必须支持动态 `import()` 懒加载、声明原语/顶点预算（严禁堆砌裸 `BoxGeometry` 炸 DrawCall）、使用共享材质 key 与 `dispose()` 追踪，不增加冷启动体积。
   - **防穿模与图标红线**：每个 3D 对象构造必须满足米制单位、Y 轴向上、Pivot 位于脚底/底面中心（`y = 0`），显式导出 `bounds`、`colliders`、`interactionSockets`、`shellLayer/bodyMask`（服装类）、`iconRecipe`（供 Track B 离线图集烘焙，彻底杜绝「140 衣映 9 图」）。
   - **自动挂接**：由 Wave 0 建立的 `src/content/packs/PackLoader.js` + `PackRegistry.js` 负责按需发现与挂载，与引擎/UI 重构完全零冲突。

---

## 二、三条并行战线职责划分与分支拓扑

全部三条分支均从同一个 **Wave 0 冻结基线（`origin/main`）** 切出：

| 战线 | 运行环境与算力编排 | Git 分支 | 核心定位（为什么放这里） | 占比 |
|---|---|---|---|---:|
| **Track A** | **本地 macOS**（多 Neon Subagent + 真实 Metal GPU / WKWebView / 键鼠实机调试） | `track/local-runtime` | 强依赖 macOS 真机 GPU/Retina/Tauri 2 WKWebView、真实键鼠手感、Rust 原生存档、以及所有 Wave 末单点 `src/main.js` 集成闸门（I0–I5） | ~25% |
| **Track B** | **现有 Gemini Web Session** (`06f0089b655ae9af`，多轮次 × 每轮 **10 Carbon Subagents**) | `track/web-systems-refactor` | 原班策划开发会话，最适合大算力批量攻克纯 JS 逻辑、CPU 调度/Worker、时钟/生命周期/领域服务、几何防穿模物理、UI Design System + 双轨图标管线、85 模块去重收口 | ~50% |
| **Track C** | **新建 Gemini Web Session**（Carbon，多轮次 × 每轮 **10 Carbon Subagents**) | `track/web-asset-factory` | 独立无限对象构造与程序化微体素素材工厂，覆盖全部 26 个多态基类与九大政体文化变体，纯增量写入 `src/content/packs/**` | ~25%（持续无限扩充） |

---

## 三、零交集独占文件所有权总表（防合并冲突铁律）

> **铁律**：任意文件在任意时刻只能归属一条战线写入。`src/main.js`、`index.html`、`vite.config.js`、`package.json`、`src/contracts/**` 由 **Track A（本地 Integrator）** 独占，Track B / Track C **严禁直接修改**（如需接入，只需在 `docs/engineering/handoffs/<WP-ID>.md` 附上精准接入说明）。

### Track A（本地 `track/local-runtime`）独占负责的工作包与文件
- **Wave 0（全部由本地先完成并推到 `main`）**：`WP-00-01` ~ `WP-00-07` + `I0`
- **Local Wave 1（真机渲染与 Tauri 性能止血）**：
  - `WP-01-01`：`src/app/BootCoordinator.js`、`src/title/**`
  - `WP-01-02`：`src/engine/SceneRenderer3D.js`、`src/engine/RenderBudget.js`
  - `WP-01-03`：`src/engine/shaders/**`、`src/engine/ShaderQuality.js`
  - `WP-01-08`：`src/resources/**`、`src/engine/PerformanceAndCullingOptimizer3D.js`、`src-tauri/tauri.conf.json`
- **Local Wave 2（真机键鼠手感与 Rust 原生存档）**：
  - `WP-02-01`：`src/input/**`
  - `WP-02-02`：`src/controllers/**`（配合 `SceneRenderer3D.js`）
  - `WP-02-05`：`src/save/**`、`src/platform/SteamPlatformAndSaves.js`、`src-tauri/src/main.rs`
- **Local Wave 3（镜头防穿墙与剖切实机调试）**：
  - `WP-03-09`：`src/physics/CameraCollision.js`、`src/engine/CutawayController.js`（配合 `SceneRenderer3D.js`）
- **全部波次单点集成与真机验收**：`I0`、`I1`、`I2`、`I3`、`I4`、`I5`（唯一允许修改 `src/main.js`、`index.html`、`vite.config.js`、`package.json`）

### Track B（现有 Gemini Web `track/web-systems-refactor`）独占负责的工作包与轮次规划
每轮最多同时派发 **10 个 Carbon Subagents**，每轮末尾统一自测并 `git push origin track/web-systems-refactor`：

- **Round B1（CPU 性能止血 + 核心时间/创角/Session/规则经济 — 9 Subagents 并行）**：
  1. `WP-01-04`：`src/world/CorrelatedNpcAndEnemyGenerator3D.js`、`src/world/SmallCrittersAndDropReachability3D.js`
  2. `WP-01-05`：`src/world/UnifiedOpenWorldDirector.js`、`src/simulation/**`
  3. `WP-01-06`：`src/world/MicroVoxelDioramaBuilder.js`、`src/world/MacroWorldGraph.js`、`src/workers/**`
  4. `WP-01-07`：`src/assets/LazyAssetQueue.js`、`src/assets/IconLoadPolicy.js`
  5. `WP-02-03`：`src/time/**`、`src/engine/AtmosphereAndWeather3D.js`
  6. `WP-02-04`：`src/app/{GameLifecycle,CampaignDraft,CampaignFactory}.js`、`src/systems/CharacterCreationAndFaceMorph3D.js`
  7. `WP-02-06`：`src/app/{WorldSession,WorldSessionTeardown,SessionTransitionCoordinator}.js`
  8. `WP-02-07`：`src/rules/DnD5eCombatAndSpells.js`、`src/systems/InteractiveNpcDialogueDirector.js`、`src/domain/{combat,quests}/**`
  9. `WP-02-08`：`src/domain/{economy,inventory}/**`
- **Round B2（全链路穿模几何与物理数学引擎 — 8 Subagents 并行）**：
  1. `WP-03-01`：`src/world/MicroVoxelDioramaBuilder.js`、`src/physics/SurfaceRegistry.js`
  2. `WP-03-02`：`src/world/ProceduralKingdomsAndSettlements3D.js`、`src/world/RoadsideAndScenicArchitecture3D.js`、`src/physics/BuildingPhysics.js`
  3. `WP-03-03`：`src/physics/{SpatialWorld,KinematicCapsule,CharacterGrounding}.js`、`src/world/UnifiedOpenWorldDirector.js`
  4. `WP-03-04`：`src/world/HeroicMiniatureSculptor3D.js`、`src/physics/RigAttachmentResolver.js`
  5. `WP-03-05`：`src/systems/WardrobeFashionAndDyeSystem3D.js`、`src/physics/GarmentFitResolver.js`
  6. `WP-03-06`：`src/physics/InteractionSocket.js`、`src/world/FloatingIslandsAndMounts3D.js`、`src/systems/BardicMusicAndInstruments3D.js`
  7. `WP-03-07`：`src/physics/LocalAvoidance.js`、`src/world/CorrelatedNpcAndEnemyGenerator3D.js`、`src/systems/PetCompanionsAndBonding3D.js`
  8. `WP-03-08`：`src/systems/MaritimeSeafaringAndShips3D.js`、`src/physics/HullCollision.js`
- **Round B3（UI Design System + 彻底去「AI 批产感」与双轨图标管线 — 7 Subagents 并行）**：
  1. `WP-04-01`：`src/ui/SvgIconsAndTheme.css`、`src/ui/design/**`
  2. `WP-04-02`：`src/ui/runtime/**`、`src/ui/InteractiveDialogueModalUI.js`
  3. `WP-04-03`：`src/ui/DiegeticHudController.js`、`src/ui/hud/**`
  4. `WP-04-04`：`src/ui/PolychromeIconLibrary.js`、`src/ui/glyphs/**`、`art/glyphs/**`、`scripts/art/validate-glyphs.mjs`
  5. `WP-04-05`：`src/ui/VoxelIsometricIconRenderer.js`、`src/ui/BakedFantasyArtAtlases.js`、`src/assets/atlas/**`、`art/recipes/**`、`scripts/art/atlas/**`、`public/art/atlas/**`
  6. `WP-04-06`：`src/ui/GuildFishingCookingTradeUI.js`、`src/ui/V11ExpansionPanelsUI.js`、`src/ui/adapters/**`
  7. `WP-04-07`：`src/ui/CartographicAtlasAndPortraits.js`、`src/ui/maps/**`、`scripts/visual/**`
- **Round B4（85 模块去重收口、Tier 1/2 扩展过门槛与真实联机 — 9 Subagents 并行）**：
  - `WP-05-01` ~ `WP-05-09`（严格按总蓝图 4.3 Wave 5 矩阵独占路径执行）

> **注意（Track B 跨轮共享文件说明）**：`MicroVoxelDioramaBuilder.js`、`UnifiedOpenWorldDirector.js`、`CorrelatedNpcAndEnemyGenerator3D.js` 在 Round B1 和 Round B2 都会改，但因为 **Round B2 严格在 Round B1 完成并提交之后启动**，同轮内零冲突！

### Track C（新建 Gemini Web Carbon `track/web-asset-factory`）独占负责的目录与轮次规划
**严格独占目录**：
- 写入白名单：`src/content/packs/<domain>/**`、`tests/packs/<domain>/**`、`docs/engineering/packs/<round>.md`
- 禁止修改：`src/main.js`、`src/contracts/**`、`src/engine/**`、`src/world/*.js`、`src/systems/**`、`src/ui/**`、`src/physics/**`、`src/registry/PolymorphicBaseClasses.js`（全部只读！）
- 每轮 10 个 Carbon Subagents 各写各自独立 `<domain>` 目录下的包文件，每轮末由该 Session 汇总更新 `src/content/packs/manifest.json`（单点更新）并运行 `node scripts/engineering/validate-asset-packs.mjs` 100% 通过后 `git push origin track/web-asset-factory`：

- **Round C1（世界自然生态与建筑空间微体素资产库 — 10 Carbon Subagents 并行）**：
  1. `src/content/packs/biomes/` — 地表生物群系与地貌奇观（`BiomeAndLandformBase`）
  2. `src/content/packs/flora/` — 乔木、灌木、花草、蘑菇、农作物低面数实例化微体素族
  3. `src/content/packs/subterranean/` — 地下六层群系、荧光孢子林与岩溶奇观（`SubterraneanStratumBiomeBase`）
  4. `src/content/packs/buildings_rural/` — 寒村/农庄/边镇贫富分级非方盒建筑（`ArchitecturalBuildingBase` / `ArchitecturalMassingAndDecayBase`）
  5. `src/content/packs/buildings_civic/` — 王都/海港特种市政商业建筑与塔楼（`ArchitecturalBuildingBase` / `ArchitecturalComplexBase`）
  6. `src/content/packs/labyrinth_structures/` — 地下迷宫栖居建筑与稀疏地底聚落（`LabyrinthInhabitedStructureBase` / `SubterraneanSparseEnclaveBase`）
  7. `src/content/packs/furnishings/` — 可摆放室内微体素家具/柜台/货架/床榻/餐桌（`PlaceableInteriorFurnishingBase`，强制含 `interactionSockets`）
  8. `src/content/packs/premises/` — 可租赁商铺/酒馆/工坊/庄园户型蓝图（`LeasablePremisesArchetypeBase`）
  9. `src/content/packs/settlement_layouts/` — 九大政体聚落规划与路边地标/桥梁/码头（`PolityNationArchetype` / `SettlementLayoutPlannerBase`）
  10. `src/content/packs/weather_curtains/` — 四季与奇观体积天气幕帘配置（`VolumetricWeatherCurtainProfileBase`）

- **Round C2（角色种族、魔物生灵、时装器皿、航海与叙事资产库 — 10 Carbon Subagents 并行）**：
  1. `src/content/packs/races_classes/` — 种族亚种外观变体与职业子职构筑包（`RaceAndSubraceBase` / `ClassAndSubclassBase`）
  2. `src/content/packs/monsters/` — 异界生态魔物与 Boss 关节雕像（`ArticulatedCreatureSculptBase` / `IsekaiMonsterEcologyArchetypeBase`）
  3. `src/content/packs/fauna/` — 野外自然动物分层体素模型（`NaturalFaunaSizeTierArchetypeBase`，通过朴素命名门禁）
  4. `src/content/packs/pets/` — 伴侣宠物微体素变体与动作配置（`TameablePetArchetypeBase`）
  5. `src/content/packs/wardrobe/` — 7 部位微体素华服与染织纹样扩展（强制含 `shellLayer`、`bodyMask`、`iconRecipe`）
  6. `src/content/packs/weapons_tools/` — 武器/盾牌/护甲/采矿冶金炼药工具与乐器变体（强制含左右手/背负 Socket）
  7. `src/content/packs/culinary_tableware/` — 美食佳酿、魔物料理与精雕器皿摆盘（`MonsterCulinaryIngredientAndDishBase`）
  8. `src/content/packs/relics_artifacts/` — 异界圣物、公会遗物与地域贸易奇珍（`IsekaiRelicAndGuildArtifactBase`）
  9. `src/content/packs/maritime/` — 远洋舰船与外海秘岛/海遇蓝图（`SeafaringVesselArchetypeBase` / `OffshoreIslandAndSeaEncounterBase`）
  10. `src/content/packs/quests_factions/` — 多阶段任务链、长歌节点、势力领地与雇员契约（`QuestChainGraphBase` / `InterconnectedSagaThreadNodeBase` / `FactionTerritoryBase` / `HiredNpcStaffContractBase`）

- **Round C3+（按九大政体文化主题无限扩展）**：可继续以每轮 10 Carbon Subagents 在 `src/content/packs/cultures/<polity>/` 持续扩充！

---

## 四、合流节奏与真机集成闸门

```text
[本地 Wave 0 冻结 & Push main + 3 分支]
   ├── Track A (本地): Local Wave 1 (渲染/Retina/Boot/WKWebView) ──┐
   ├── Track B (Web1): Round B1 (NPC/世界/Worker/时钟/创角/经济)  ──┼─► [本地 Integrator I1+I2 合并到 main + macOS 真机 60FPS 实测]
   └── Track C (Web2): Round C1 (生态/建筑/家具/聚落 10 素材包)   ──┘
                                                                     ↓ (re-sync 3 分支)
   ├── Track A (本地): Local Wave 2+3 (WASD操控/Tauri存档/镜头剖切) ─┐
   ├── Track B (Web1): Round B2 (全链路穿模物理引擎 8 包)          ──┼─► [本地 Integrator I3 合并 + 防穿模实机回归]
   └── Track C (Web2): Round C2 (生灵/魔物/时装/器皿/航海 10 素材包) ─┘
                                                                     ↓
   ├── Track B (Web1): Round B3 (UI Design System + 双轨图标)      ──► [本地 Integrator I4 合并 + 视觉回归]
   └── Track B (Web1): Round B4 (85模块去重 + Tier 1/2 + 真实联机) ──► [本地 Integrator I5 最终发行验收]
```
