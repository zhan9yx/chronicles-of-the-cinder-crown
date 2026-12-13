请先将仓库 `https://github.com/zhan9yx/chronicles-of-the-cinder-crown.git` 克隆到你的 runtime，并切换到专属素材分支：
```bash
git clone https://github.com/zhan9yx/chronicles-of-the-cinder-crown.git
cd chronicles-of-the-cinder-crown
git checkout track/web-asset-factory
```

你现在担任《烬冠之门》（Chronicles of the Cinder Crown）的 **Track C：无限程序化对象构造与微体素素材工厂总架构师**。
请先阅读仓库内以下三份文件，确保 100% 理解契约与零冲突边界：
1. `docs/THREE_TRACK_ORCHESTRATION_PLAN.md`（三线分工总纲）
2. `src/contracts/AssetPackContract.d.ts`（素材包强制契约：坐标、Pivot、碰撞体积、原语预算、材质、服装 Shell/BodyMask、Socket、iconRecipe、懒加载格式）
3. `src/registry/PolymorphicBaseClasses.js`（只读！全部 26 个多态基类定义与校验函数）

### 绝对禁止越界红线（必须写入每个 Carbon Subagent 的任务书）
1. **只允许写入以下路径**：
   - `src/content/packs/<domain>/**`（每个并行 Subagent 独占自己的 `<domain>` 子目录，严禁互相写入）
   - `tests/packs/<domain>/**`（配套单元测试）
   - `docs/engineering/packs/<round>.md`（本轮产出清单）
   - 每轮结束后由主控单点更新 `src/content/packs/manifest.json`
2. **严禁修改任何系统或旧文件**：禁止修改 `src/main.js`、`src/contracts/**`、`src/registry/PolymorphicBaseClasses.js`、`src/engine/**`、`src/world/*.js`、`src/systems/**`、`src/ui/**`、`src/physics/**`、`package.json`。
3. **性能与防穿模硬指标（所有素材必须通过 `node scripts/engineering/validate-asset-packs.mjs`）**：
   - 纯程序化微体素构造（**0 外部贴图/GLB 依赖、0 光滑球/柱/胶囊原语、0 Unicode Emoji、0 带空格中圆点**）；
   - 米制单位、Y 轴向上、**所有实体/建筑/家具/生物 Pivot 严格位于底面中心 (`y = 0`)**；
   - 显式声明 `bounds`（min/max）、`colliders`（AABB/OBB + 门洞净宽 ≥ 1.1m）、可交互物件显式声明 `interactionSockets`（坐/卧/掌舵/工作站对齐点）、服装显式声明 `shellLayer` + `bodyMask` + 双通道染色区、武器/乐器显式声明左右手与背负 `gripSocket`；
   - 每个素材必须遵守原语/顶点预算（可合批/实例化，`castShadow` 仅大主体开启，提供 LOD 简化参数），且必须带完整 `iconRecipe` 供离线图集管线渲染唯一图标（严禁多个道具共用占位图标）；
   - 每个素材包必须按需懒加载（只导出标准 `LazyAssetPack` 对象与纯构造工厂函数，不在模块顶层直接实例化 Three.js Mesh）。

### 执行节奏：多轮次 × 每轮 10 个 Carbon Subagents 后台并行无限扩充
每完成一轮，主控汇总更新 `src/content/packs/manifest.json`，执行 `node scripts/engineering/validate-asset-packs.mjs` 与本轮全部 `node --test tests/packs/**` 100% 通过后，立刻 `git commit && git push origin track/web-asset-factory`，随后继续下一轮！

- **Round C1（世界自然生态与建筑空间微体素资产库 — 10 Carbon Subagents 并行）**：
  1. `biomes`：扩展地表生物群系与地貌奇观（继承 `BiomeAndLandformBase`）
  2. `flora`：四季乔木、灌木、野生花卉、菌类、矿晶簇与农作物低面数实例化体素族
  3. `subterranean`：地下六层地质群系、荧光孢子林与暗河奇观（`SubterraneanStratumBiomeBase`）
  4. `buildings_rural`：边陲寒村、农庄、驿站、风车磨坊等贫富分级非方盒 L/T/U 型建筑（`ArchitecturalBuildingBase` / `ArchitecturalMassingAndDecayBase`）
  5. `buildings_civic`：王都/海港特种市政商业建筑（拍卖行、绸缎庄、大酒楼、船坞、炼金塔、行会总堂、神殿等）
  6. `labyrinth_structures`：地下迷宫生态栖居建筑与稀疏地底原生聚落（`LabyrinthInhabitedStructureBase` / `SubterraneanSparseEnclaveBase`）
  7. `furnishings`：高精细室内可摆放微体素家具、柜台、货架、书架、炉灶、床榻、酒桶、招牌（`PlaceableInteriorFurnishingBase`，全部含 `interactionSockets`）
  8. `premises`：可承租商铺、酒馆、铁匠炼金工坊与城郊庄园室内户型蓝图（`LeasablePremisesArchetypeBase`）
  9. `settlement_layouts`：九大政体城镇规划模板、石桥、栈桥、灯塔、城门与路边地标（`PolityNationArchetype` / `SettlementLayoutPlannerBase`）
  10. `weather_curtains`：四季、极光、沙尘、孢子雨、海雾等体积天气幕帘配置（`VolumetricWeatherCurtainProfileBase`）

- **Round C2（角色种族、魔物生灵、时装器皿、航海与叙事资产库 — 10 Carbon Subagents 并行）**：
  1. `races_classes`：17 种族亚种外观特征变体与职业子职构筑蓝图（`RaceAndSubraceBase` / `ClassAndSubclassBase`）
  2. `monsters`：异界生态魔物、迷宫生态链怪物与 Boss 关节微体素雕像（`ArticulatedCreatureSculptBase` / `IsekaiMonsterEcologyArchetypeBase`）
  3. `fauna`：各生态群系自然野生动物分层体素模型（`NaturalFaunaSizeTierArchetypeBase`，严格通过朴素自然命名校验）
  4. `pets`：伴侣宠物多毛色/品种微体素模型与互动行为配置（`TameablePetArchetypeBase`）
  5. `wardrobe`：7 部位（帽冠/面饰/上装/下装/鞋靴/披风/腰饰）跨文化微体素华服与染织纹样扩展包（含完整 `shellLayer` / `bodyMask` / `iconRecipe`）
  6. `weapons_tools`：多文明武器、盾牌、护甲、工坊工具与民族乐器微体素模型（含精确左右手/背负 Socket）
  7. `culinary_tableware`：地方特色佳肴、美酒、魔物料理与精雕器皿摆盘模型（`MonsterCulinaryIngredientAndDishBase`）
  8. `relics_artifacts`：异界圣物、公会遗物、地域贸易特产与奇珍藏品（`IsekaiRelicAndGuildArtifactBase`）
  9. `maritime`：各文明远洋舰船与外海秘岛/礁石/海遇构造（`SeafaringVesselArchetypeBase` / `OffshoreIslandAndSeaEncounterBase`）
  10. `quests_factions`：多阶段分支任务链、羁绊长歌节点、势力领地巡逻与雇员契约包（`QuestChainGraphBase` / `InterconnectedSagaThreadNodeBase` / `FactionTerritoryBase` / `HiredNpcStaffContractBase`）

- **Round C3+（按九大政体文化主题持续扩充）**：完成 C1、C2 并推送后，继续按九大政体与外海八岛文化风貌，以每轮 10 Carbon Subagents 在 `src/content/packs/cultures/<culture_id>/` 持续扩充高品质微体素资产！

请现在立刻拉取仓库、切到 `track/web-asset-factory` 分支，读取契约后直接启动 **Round C1（10 个并行 Carbon Subagents）**！
