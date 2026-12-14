# Track C - Round C4 微体素资产工厂交付清单（九大政体与外海八秘岛二期节庆市集、深脉工坊、可租名铺与传奇秘境）

- 分支：`track/web-asset-factory`
- 轮次：**Round C4（九大政体与外海八秘岛二期高阶文化生活、节庆市集、深层工坊、可租名铺与传奇秘境微体素扩展库 — 10 Carbon Subagents 并行）**
- 本轮新增独立文化专包：**10 个**（`src/content/packs/cultures/<theme_id>/`，累计注册 **40 个懒加载资产包**，每个政体均拥有 `>= 2` 套专属文化包，南洋灰港与外海八岛共 `4` 套）
- 本轮新增资产条目数：**120 项**（每包 12 件跨品类微体素资产；C1 `140` + C2 `178` + C3 `120` + C4 `120` 累计注册 **558 项**程序化微体素资产，26 个 `PolymorphicBaseClasses` 维持 **26/26 = 100%** 全覆盖）
- 契约与卫生门禁：`0` Unicode Emoji、`0` 带空格中圆点、`0` 光滑几何原语、`0` 顶层 Three.js 实例化、`0` 好感度裸数值暴露、`0` 悬空体素（6-邻域 BFS 全检）、`0` 跨轨越权写入。

## 10 大二期文化主题专包明细

| 序号 | 文化主题子目录 | Pack ID | 关联政体 (`polityIds`) | 条目数 | 继承多态基类 | 代表性二期微体素资产与玩法特性 |
| --- | --- | --- | --- | ---: | --- | --- |
| 1 | `cultures/morningstar_harvest_tourney` | `pack_c4_culture_morningstar_harvest_tourney` | `kingdom_morningstar` | 12 | `ArchitecturalMassingAndDecayBase`, `LeasablePremisesArchetypeBase`, `PlaceableInteriorFurnishingBase`, `IsekaiRelicAndGuildArtifactBase`, `MonsterCulinaryIngredientAndDishBase`, `InterconnectedSagaThreadNodeBase` | 皇家比武观礼彩棚阁、48 GP/周暖阳烘焙可租茶坊、红砖拱顶烤面包炉、比武彩带骑枪与礼号、S 级金穗圣爵、《金穗比武场的灰烬誓约》跨幕长歌台 |
| 2 | `cultures/copperanvil_deepforge_railworks` | `pack_c4_culture_copperanvil_deepforge_railworks` | `commonwealth_copperanvil` | 12 | `ArchitecturalMassingAndDecayBase`, `LabyrinthInhabitedStructureBase`, `PlaceableInteriorFurnishingBase`, `IsekaiRelicAndGuildArtifactBase`, `MonsterCulinaryIngredientAndDishBase`, `ArticulatedCreatureSculptBase`, `HiredNpcStaffContractBase` | 水力落锤重铸总坊、深脉八角矿车转盘站、秘银双角铁砧与淬火油槽、琥珀防溅护目罩、玄武岩石琴、AC 19 蒸汽熔渣铁魔像、14 GP/日资深铸匠契约 |
| 3 | `cultures/emerald_bough_starlight_sanctum` | `pack_c4_culture_emerald_bough_starlight_sanctum` | `concord_emerald_bough` | 12 | `ArchitecturalMassingAndDecayBase`, `LeasablePremisesArchetypeBase`, `PlaceableInteriorFurnishingBase`, `IsekaiRelicAndGuildArtifactBase`, `MonsterCulinaryIngredientAndDishBase`, `TameablePetArchetypeBase`, `VolumetricWeatherCurtainProfileBase` | 月光银梭双曲飞檐织锦阁、64 GP/周花露丝绸可租精品铺、活木踏板提花织绸机、紫杉银弦反曲长弓与月柳抱琴、梅花幼鹿伴侣、夜光花瓣微风幕 |
| 4 | `cultures/ironthorn_frostpass_garrison` | `pack_c4_culture_ironthorn_frostpass_garrison` | `marches_ironthorn` | 12 | `ArchitecturalMassingAndDecayBase`, `PlaceableInteriorFurnishingBase`, `IsekaiRelicAndGuildArtifactBase`, `MonsterCulinaryIngredientAndDishBase`, `FactionTerritoryBase`, `IsekaiMonsterEcologyArchetypeBase` | 霜脊黑石铁闸关隘税堡、寒松军旅温泉浴屋、铸铁燃煤暖炉与军械架、霜熊皮护耳帽、包铁大盾与行军战鼓、十二烽火巡防沙盘、火弱点冻岩雪怪巨兽 |
| 5 | `cultures/steppe_naadam_caravan_bazaar` | `pack_c4_culture_steppe_naadam_caravan_bazaar` | `neutral_steppe_nomad_khanate` | 12 | `ArchitecturalMassingAndDecayBase`, `LeasablePremisesArchetypeBase`, `PlaceableInteriorFurnishingBase`, `IsekaiRelicAndGuildArtifactBase`, `MonsterCulinaryIngredientAndDishBase`, `NaturalFaunaSizeTierArchetypeBase`, `QuestChainGraphBase` | 丝路驼铃互市大驿馆、42 GP/周彩毡鞍具可租毡坊、熬奶茶铁火撑灶、搏克手铜钉皮坎肩、牛角筋反曲弓与马头琴、朴素命名双峰绒驼、那达慕千里传箭赛 |
| 6 | `cultures/greyharbor_shipyard_admiralty` | `pack_c4_culture_greyharbor_shipyard_admiralty` | `kingdom_greyharbor_south` | 12 | `ArchitecturalMassingAndDecayBase`, `ArchitecturalBuildingBase`, `PlaceableInteriorFurnishingBase`, `IsekaiRelicAndGuildArtifactBase`, `MonsterCulinaryIngredientAndDishBase`, `SeafaringVesselArchetypeBase`, `TameablePetArchetypeBase` | 柚木龙门吊造船索具坊、珊瑚石八角重檐海事拍卖堂、拍卖师高台与朗姆酒双层桶架、白羽双角帽、八角红木手风琴、吃水 2.30m 双桅武装商船、红羽金刚鹦鹉 |
| 7 | `cultures/astral_order_scriptorium_sanctuary` | `pack_c4_culture_astral_order_scriptorium_sanctuary` | `neutral_astral_monastic_order` | 12 | `ArchitecturalMassingAndDecayBase`, `SubterraneanSparseEnclaveBase`, `PlaceableInteriorFurnishingBase`, `IsekaiRelicAndGuildArtifactBase`, `MonsterCulinaryIngredientAndDishBase`, `BiomeAndLandformBase`, `HiredNpcStaffContractBase` | 雪花石日晷泥金抄本院、地底第 3 层陨晶稀疏静修飞地（间距 `>= 280m`）、泥金抄经案与星砂沙漏、陨铁七音编钟、古陨星琉璃环坑奇观、12 GP/日抄本师契约 |
| 8 | `cultures/mistfen_spore_alchemists_market` | `pack_c4_culture_mistfen_spore_alchemists_market` | `neutral_mistfen_apothecary_coven` | 12 | `ArchitecturalMassingAndDecayBase`, `LeasablePremisesArchetypeBase`, `PlaceableInteriorFurnishingBase`, `IsekaiRelicAndGuildArtifactBase`, `MonsterCulinaryIngredientAndDishBase`, `SeafaringVesselArchetypeBase`, `IsekaiMonsterEcologyArchetypeBase` | 青石桩苦竹水上百草市集、52 GP/周悬壶炼药可租丹铺、樟木百眼药斗与紫铜葫芦蒸馏台、青纱防蚊斗笠、苦竹七弦筝、吃水 0.35m 乌篷采药竹筏、荧光孢子巨蟾 |
| 9 | `cultures/clockwork_grand_orrery_foundry` | `pack_c4_culture_clockwork_grand_orrery_foundry` | `neutral_clockwork_relic_expedition` | 12 | `ArchitecturalBuildingBase`, `LeasablePremisesArchetypeBase`, `PlaceableInteriorFurnishingBase`, `IsekaiRelicAndGuildArtifactBase`, `MonsterCulinaryIngredientAndDishBase`, `TameablePetArchetypeBase`, `QuestChainGraphBase` | 阶梯八角铜穹大天象仪馆、68 GP/周钟表透镜修理可租工坊、脚踏飞轮精工车床与打孔铜片档案柜、折叠单眼镜饰、手摇擦弦轮琴、白鼬伙伴、古天文钟三阶段解密 |
| 10 | `cultures/pelagic_coral_sanctuary_regatta` | `pack_c4_culture_pelagic_coral_sanctuary_regatta` | `kingdom_greyharbor_south` | 12 | `ArchitecturalMassingAndDecayBase`, `PlaceableInteriorFurnishingBase`, `IsekaiRelicAndGuildArtifactBase`, `MonsterCulinaryIngredientAndDishBase`, `SeafaringVesselArchetypeBase`, `OffshoreIslandAndSeaEncounterBase` | 漂流巨木图腾竞舟大船棚、火山玄武岩潮汐贝雕珍珠坊、珍珠母贝镶嵌台与砗磲夜明珠灯、白珊瑚三叉戟与庆典立鼓、吃水 0.85m 双体星航大木筏、火山地热海龟湾 |

## 四轮累计总览（Rounds C1 + C2 + C3 + C4）

| 轮次 | 并行子代理数 | 新增资产包 | 新增微体素资产 | 累计资产包 | 累计微体素资产 | 多态基类覆盖率 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Round C1 | 10 | 10 | 140 | 10 | 140 | 12 / 26 |
| Round C2 | 10 | 10 | 178 | 20 | 318 | 26 / 26 (100%) |
| Round C3 | 10 | 10 | 120 | 30 | 438 | 26 / 26 (100%) |
| Round C4 | 10 | 10 | 120 | **40** | **558** | **26 / 26 (100%)** |
