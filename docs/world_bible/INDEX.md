# 《烬冠之门》模块化世界观设定集索引（渐进加载指南）

写手从[短篇创作页](../SHORT_STORY_CRAFT_SKILL.md)出发，在这里挑选与故事有关的背景。通用的世界规则、生态与物源维护在[五层设定库](../../src/content/world_registry/)，四城一港提供具体的地方生活。用 `npm run eng:world -- --find 灰帆港` 这样的命令查词，缺少的设定由编辑补齐。

---

## 一、渐进加载规则（Progressive Loading）

写作前请按以下两层按需载入文档，切勿一次性塞入无关地区设定，以免稀释当前场景的地域质感。

### 1. 通用入口和当前地方背景

| 文档 | 定位与职责 | 载入条件 |
| --- | --- | --- |
| [REGISTRY_AND_SESSION3.md](REGISTRY_AND_SESSION3.md) | 通用设定查词、物源登记、四档体量尺度，以及正文与旁单的写作入包规范 | 设定编辑收稿、独立编辑录用和任务作者改编时查阅 |
| [00_CORE_WORLD_LORE.md](00_CORE_WORLD_LORE.md) | 当前四城一港的世界基调、币值、晶石、深井、历法与潮汐 | 写本地背景时载入 |

### 2. 按需专题层（仅载入与本篇直接相关的 1–3 篇）

| 文档 | 对应区域与主题 | 推荐载入场景 |
| --- | --- | --- |
| [regions/01_freeport_greyharbor.md](regions/01_freeport_greyharbor.md) | 灰帆大自由港（`hub_grand_freeport`） | 海港贸易、海关缉私、拍卖鉴伪、外礁灯塔与低潮暗湾、深井主井口、跨海远东客卿 |
| [regions/02_dawncrest_morningstar.md](regions/02_dawncrest_morningstar.md) | 晨辉城与晨星王国（`capital_morningstar_dawncrest`） | 王庭法理、禁卫骑士、贵族门阀、漕运粮市、双钟楼圣殿、城乡税务与民生 |
| [regions/03_whitebirch_emeraldbough.md](regions/03_whitebirch_emeraldbough.md) | 白桦城与翡翠枝林盟（`capital_emeraldbough_whitebirch`） | 木精灵与巡林客、银镜湖、旧水权与林地契约、草木染织、盗伐与林界冲突 |
| [regions/04_ironvein_copperanvil.md](regions/04_ironvein_copperanvil.md) | 铁脉城与铜砧山国（`capital_copperanvil_ironvein`） | 矮人工匠、蒸汽地热矿道、青纹银验矿、石坊师徒与署名权、行会垄断与矿难 |
| [regions/05_frostgate_ironthorn.md](regions/05_frostgate_ironthorn.md) | 霜关城与铁棘边疆（`capital_ironthorn_frostgate`） | 北境封关、军纪与退役金、雪原魔物狩猎、冬牧补给、烽火信令与边贸走私 |
| [regions/06_wilderness_and_deepwell.md](regions/06_wilderness_and_deepwell.md) | 广袤荒野与百层深井（`wilderness` / `deepwell`） | 八大地貌魔物生态、中立聚落与敌对势力、古遗迹、百层深井层级与地下社会、秘层异象逻辑 |
| [07_factions_and_epistemic_boundaries.md](07_factions_and_epistemic_boundaries.md) | 五大势力利害矩阵与**角色认知分层表** | 涉及跨国利益博弈、派系冲突、高层密闻，或需要校准平民、行会、高层说话边界时 |

### 典型载入组合示例

- **灰帆港外礁缉私短篇**：`00` + `regions/01`
- **白桦林缘农庄争水与巡林客中篇**：`00` + `regions/03` + `07`
- **从灰帆拍卖厅追查到铜砧矿区与私人荒野石坊的跨章连环**：`00` + `regions/01` + `regions/04` + `07`
- **深井三十层失联小队与外围侧井营救长篇**：`00` + `regions/01` + `regions/06` + `07`
- **霜关封关前夕矿工撤离与雪原追猎**：`00` + `regions/05` + `regions/06`

---

## 二、写手怎样使用地方背景

挑一件本地人才熟悉的事，想想它会怎样改变人物今天的打算。需要时翻一翻[角色认知边界](07_factions_and_epistemic_boundaries.md)，分清一个人亲眼所见和他听来的消息。读者跟着他行动，也会逐渐熟悉这里的生活。

成稿交给[独立编辑](../SHORT_STORY_SELECTION.md)先读小说。入选后再按[代表路线上的行动](REGISTRY_AND_SESSION3.md)评估改编体量，阅读字数单独记录。

---

## 三、全仓规范命名速查（入包对齐用）

小说里按说话人的习惯使用中文正名或别名，任务作者入包时再按右侧标识绑定。

| 区域或势力正名 | 规范区域标识 | 对应政体或阵营标识 |
| --- | --- | --- |
| 灰帆大自由港（简称灰帆港、自由港） | `hub_grand_freeport` | `kingdom_greyharbor_south` |
| 晨辉城（晨星王国首都、晨冠王都） | `capital_morningstar_dawncrest` | `kingdom_morningstar` |
| 白桦城（翡翠枝林盟核心） | `capital_emeraldbough_whitebirch` | `concord_emerald_bough` |
| 铁脉城（铜砧山国核心） | `capital_copperanvil_ironvein` | `commonwealth_copperanvil` |
| 霜关城（铁棘边疆重城） | `capital_ironthorn_frostgate` | `marches_ironthorn` |
| 广袤荒野（外域官道、林谷与私领） | `wilderness` | 视邻近四国或中立聚落而定 |
| 百层深井（含主井口与 14 座外围侧井） | `deepwell` | 地表主门归灰帆港，地下自成生态 |
