# Track C — Round C6 工程里程碑报告：异世界大世界 RPG 随机生态、慢生活与路线 C 混合渲染预兼容（累计 50 包 / 1,000 项资产）

## 1. 轮次定位与四大全局铁律落实

Round C6 围绕《烬冠之门》**「部分确定性骨架 + 大部分随机生成（地图/任务/NPC/奇遇）」异世界大世界 RPG** 核心体验，通过 10 路并行 Carbon Subagent 新建 10 个独立懒加载资产包（`pack_c6_*`），一次性交付 **320 项**高辨识度程序化微体素与随机奇遇资产，使全厂累计规模跃升至 **50 个懒加载包 / 1,000 项资产**。

| 全局铁律 | 工程验收标准 | 实测达成结果 |
| :--- | :--- | :--- |
| **1. 严格写隔离** | 仅允许新增/修改 `src/content/packs/**`、`tests/packs/**`、`docs/engineering/packs/**` | `check-ownership.mjs --track track/web-asset-factory` **0 越界** |
| **2. 去 AI 味人话命名** | C6 全部中文名 **2–6 字**，接地气有质感；`lore` **25–60 字**具象描写工艺、气味、人物与用途 | 320 项 C6 资产 100% 符合 `2..6` 字纯汉字短名与 `25..60` 字实感描述，全库 0 文艺腔套话 |
| **3. 100% 原创 IP 洁净** | 全库源码与描述符 0 外部作品专有名词（连同历史 C2 星界剑裔条目一并完成零豁免原创化） | 全库 50 包 / 1,000 项资产与源码文件 **0 外部 IP 词条命中（零豁免）** |
| **4. 十层四面浮雕与路线 C 预兼容** | 建筑四面完整挑檐/窗台/百叶窗/隅石/门廊/底座杂物；衣橱与防具挂载纯数据 `hybridRenderHints` | 新增 45 座建筑 100% 达标四面浮雕门禁；44 件服饰/发型/面饰/魔物防具 100% 挂载 `hybridRenderHints` 与双通道染色掩码 |

## 2. Round C6 十路新增懒加载包明细（10 包 / 320 项新资产）

| 序号 | 包 ID (`pack_c6_*`) | 归属域 (`domain`) | 数量 | 核心内容与玩法支撑 |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `pack_c6_homeland_spawns_villages` | `buildings_rural` | 28 | 人类、矮人、精灵、兽人、龙裔、魔族边疆、海港游商 7 大文化圈开局住宅、铁匠驿棚、集市摊位与村口界碑 |
| 2 | `pack_c6_guild_and_frontier_halls` | `buildings_civic` | 24 | 悬赏大厅、鉴定柜台厅、铁匠锻院、炼金工坊、魔晶高塔、领主议事堂、风车磨坊、温泉旅社与自建营地木屋等领地设施 |
| 3 | `pack_c6_route_c_cloaks_hair_expressions` | `wardrobe` | 36 | 披风斗篷、围巾袍摆、肩甲旅帽、背囊、角饰面具与 8 款立体发型簇，全量内建 `hybridRenderHints` 摆动权重与表情槽位 |
| 4 | `pack_c6_mh_monster_ecology_parts` | `monsters` | 48 | 24 种原创生态魔物（岩背巨蜥、霜角古鹿、赤鳞飞龙、沼泥蟹王、晶壳甲虫、影翼枭熊等）+ 24 件一一对应脚印爪痕/蜕皮/可剥取部位 |
| 5 | `pack_c6_mh_monster_forged_gear` | `weapons_tools` | 32 | 与 24 种魔物 1 对 1 绑定的 24 把八流派兵刃（大剑/太刀/战锤/长枪/复合弓/魔导杖/重盾/双刀）+ 8 件路线 C 兼容魔物防具 |
| 6 | `pack_c6_isekai_slow_life_homestead` | `furnishings` | 36 | 红果苹果树、紫藤葡萄架、茶田蜂箱、玻璃花房、畜栏鸡舍、湖畔木钓台、酿酒橡木桶、红铜蒸馏器、踏板织布机、柴陶窑与庭院木秋千 |
| 7 | `pack_c6_camp_feasts_and_tavern_dishes` | `culinary_tableware` | 32 | 单 DrawCall 多层立体炊具与盛宴：黑铁大锅、手摇烤肉架、炖汤粗陶钵、盐渍鳕鱼排、蜜烤野猪肋、红烩飞龙肉、蟹黄焗饭盅等 |
| 8 | `pack_c6_wow_mounts_caravans_companions` | `pets` | 24 | 重甲战马、陆行羽兽、巨角牡鹿、熔岩鞍蜥、行商四轮车、浮空魔导艇、灰羽林鸮、赤毛小狐与青胶魔宠等 100% 原创坐骑伙伴 |
| 9 | `pack_c6_labyrinth_floors_and_ff_crystals` | `labyrinth_structures` | 28 | 晶石矿脉层、倒悬钟楼层、荧光菌林层、熔岩铁桥层、淹没神殿层、浮空风蚀层、魔导主晶柱、首领青铜门、安全屋石碑与排雷陷阱 |
| 10 | `pack_c6_random_encounters_and_copy_audit` | `quests_factions` | 32 | 16 个带 3D 现场标志物的路边奇遇/悬赏 + 16 个纯数据多分支偶遇模板（每项 >= 3 分支能力检定）+ 全库 C1–C6 文案与 IP 自动化质检 |

## 3. 累计工厂资产总览（Rounds C1–C6）

- **总注册懒加载包数**：**50 包**（覆盖全部 21 个 `ASSET_PACK_DOMAINS` 与全部 26 个 `POLYMORPHIC_BASE_CLASSES`）
- **总程序化微体素与叙事资产数**：**1,000 项**（C1: 140 + C2: 178 + C3: 120 + C4: 120 + C5: 122 + C6: 320）
- **四道硬性工程门禁**：
  - `npm run eng:packs`
  - `npm run eng:contracts`
  - `node scripts/engineering/check-ownership.mjs --track track/web-asset-factory`
  - `node --test tests/packs/**/*.test.js`
