# Track C - Round C2 微体素资产工厂交付清单

- 分支：`track/web-asset-factory`
- 轮次：**Round C2（角色种族、魔物生灵、时装器皿、航海与叙事资产库 — 10 Carbon Subagents 并行）**
- 本轮新增独立资产包：**10 个**（累计注册 **20 个懒加载资产包**）
- 本轮新增资产条目数：**178 项**（累计注册 **318 项**程序化微体素资产，全部 26 个官方 `PolymorphicBaseClasses` 达成 **26/26 = 100%** 覆盖）
- 契约与卫生门禁：`0` Unicode Emoji、`0` 带空格中圆点、`0` 光滑几何原语、`0` 顶层 Three.js 实例化、`0` 好感度数值暴露、`0` 跨轨越权写入。

## 10 大领域包明细

| 序号 | Domain | Pack ID | 条目数 | 继承多态基类 | 关键几何、物理与规则特性 |
| --- | --- | --- | ---: | --- | --- |
| 1 | `races_classes` | `pack_c2_races_classes_builds` | 29 | `RaceAndSubraceBase`, `ClassAndSubclassBase` | 17 大种族全身 `voxelMorph` 解剖微体素雕像（`footPlaneY = 0`）+ 12 职业双子职圣徽展示台 |
| 2 | `monsters` | `pack_c2_monsters_isekai_ecology` | 14 | `IsekaiMonsterEcologyArchetypeBase`, `ArticulatedCreatureSculptBase` | 10 种异界生态克制与可解剖食材魔物 + 4 尊多关节首领巨像（`AC <= 21`） |
| 3 | `fauna` | `pack_c2_fauna_natural_wildlife` | 18 | `NaturalFaunaSizeTierArchetypeBase` | 跨越全部 5 级自然体型包络、100% 朴素自然命名、Boids 逃逸与座头鲸海面喷潮 |
| 4 | `pets` | `pack_c2_pets_companions` | 12 | `TameablePetArchetypeBase` | 12 种多毛色伴侣宠物、4 级姿态演进（0 好感数值暴露）、寻宝与商铺迎客防鼠增益 |
| 5 | `wardrobe` | `pack_c2_wardrobe_fashion_dyes` | 21 | `IsekaiRelicAndGuildArtifactBase` | 7 大部位 x 3 套跨文化华服、`L1..L4` 壳层外扩防穿模、双通道动态染色 + 五金固色 |
| 6 | `weapons_tools` | `pack_c2_weapons_tools_instruments` | 18 | `IsekaiRelicAndGuildArtifactBase` | 6 武器盾牌 + 6 百业工具 + 6 可演奏民族乐器，精确单位四元数左右手/背负挂点 |
| 7 | `culinary_tableware` | `pack_c2_culinary_tableware_feasts` | 16 | `MonsterCulinaryIngredientAndDishBase` | 16 道地方佳肴与魔物料理双层立体器皿摆盘，单顶点色材质 `DrawCall === 1` 合批 |
| 8 | `relics_artifacts` | `pack_c2_relics_artifacts_curios` | 16 | `IsekaiRelicAndGuildArtifactBase` | 完整覆盖 `F~SSS` 九级铭牌、真眼鉴定解锁、诅咒盲戴警告与双态微体素模型 |
| 9 | `maritime` | `pack_c2_maritime_vessels_islands` | 14 | `SeafaringVesselArchetypeBase`, `OffshoreIslandAndSeaEncounterBase` | 6 艘四类推进帆装舰船（龙骨对齐 `-draftDepthM`）+ 8 处外海秘岛、沉船与须鲸海遇 |
| 10 | `quests_factions` | `pack_c2_quests_factions_contracts` | 20 | `QuestChainGraphBase`, `InterconnectedSagaThreadNodeBase`, `FactionTerritoryBase`, `HiredNpcStaffContractBase` | 5 分支任务链 + 5 幕跨层长歌节点 + 4 势力巡逻网 + 6 岗位百业雇员契约（`5-15 GP/日`） |
