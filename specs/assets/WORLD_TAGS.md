# CLOUD-R6-A 世界标签填写规则

[全库交接命令](WORLD_INTEGRATION.md) / [JSON Schema](../../data/asset_standards/world_integration.v1.schema.json) / [受控词表](../../data/asset_standards/world_tag_dictionary.v1.json)

## 每件资产要填什么

保留根对象 `schemaVersion: 1` 和完整的 `entries[]`。保留每行机器字段 `assetId`、`category`、`boundsM`、`previewOnlyMesh`、`world.integration.mode`，仅 `biome_wonder` 具有必填的 `scaleSemantic`。校准件的用途固定为 `calibration`，宏观沙盘固定为 `landform`。依据模型、包说明和使用场景核对每一行，完成后才把 `reviewStatus` 从 `pending_cloud_review` 改为 `reviewed`。

| 字段 | 回填规则 |
|---|---|
| `world.role` | 从词表 `categories[category].roles` 选择实际用途。不能用文件名猜测 |
| `world.biomes[]`、`world.cultures[]`、`world.zones[]` | 分别按同名词表多选，不重复。预填仅按注册表和[别名表](../../godot/data/full_catalog_biome_rules.json)归一化，需复核。包默认值需逐行展开 |
| `world.placement.surface` | 从 `surfaces` 选择承托面或宿主。墙、顶、桌、架等需留真实依附点证据 |
| `world.placement.alignment` | 从 `alignments` 选择竖直、法线、道路切线、岸线、水流或挂点对齐 |
| `world.placement.slopeMaxDeg` | 默认 `null` 沿用引擎策略。有测量依据时可填 0 至 90 度 |
| `world.placement.minSpacingM` | 默认 `null` 沿用引擎策略。特殊地标需要独立间距时填非负米数 |
| `world.integration.baseProfile` | 从 `baseProfiles` 选择基底或绑定方式，确实无基底用 `none` |
| `world.rarity` | 依出现频度和唯一性选 `common`、`uncommon`、`rare` 或 `unique`。具体密度和权重由引擎管理 |
| `world.settlementTiers[]` | 从 `settlementTiers` 多选适用聚落/营地等级（`camp_lair`、`hamlet`、`village`、`market_town`、`fortified_town`、`capital_district`），不重复。受 `world_role_constraints.v1.json` 严格高度与职能边界约束；`previewOnlyMesh: true` 资产保持空数组 `[]` |
| `world.storyBand` | 从 `storyBands` 选择建筑层高分档（`prop_only`、`1_story`、`2_story`、`3_story`、`monumental`），非建筑品类或微型墙饰配件固定为 `prop_only` |
| `world.footprintClass` | 从 `footprintClasses` 按实测 `boundsM` 占地尺寸选择（`micro`、`small`、`medium`、`large`、`monumental`） |
| `world.styleFamily` | 从 `styleFamilies` 选择中性建筑/环境风格族（`rural_timber_thatch`、`half_timber_town`、`dressed_stone_civic`、`fortification_keep`、`volcanic_forge`、`alpine_slate`、`sunstone_arcade`、`sylvan_organic`、`coastal_maritime`、`ruin_lair`、`neutral_universal`），严禁写入临时城市名 |
| `world.compoundRole` | 从 `compoundRoles` 选择院落/营地组合职能（`standalone`、`precinct_anchor`、`flanking_wing`、`perimeter_wall`、`gatehouse`、`courtyard_prop`、`lair_den`、`lair_totem`、`street_verge`） |

## 聚落等级与尺度边界约束

所有受控标签键名必须保持中性语义英文（`snake_case`），禁止包含带空格中间点、表情符号或临时地名。规模边界以[语义与尺度约束](../../data/asset_standards/world_role_constraints.v1.json)的 `settlementTierConstraints` 为唯一事实源，由确定性富化器 `scripts/engineering/enrich-world-scale-tags.mjs` 生成并由 `scripts/engineering/check-world-tags.mjs` 门禁验收：

| 聚落等级 | 建筑高度上限 | 允许 `storyBand` | 禁止结构特征与典型用途 |
|---|---|---|---|
| `camp_lair` | `<= 12.5m` | `prop_only`、`1_story`、`2_story` | 怪物巢穴、残垣断壁、骨/木图腾、帐篷、拒马、火盆、简陋棚屋与野外/深井避难营地；禁止 `3_story`、`monumental` 与正规城镇石构 |
| `hamlet` | `<= 8.5m` | `prop_only`、`1_story` | 小型乡间村落（单层或 1.5 层农舍、谷仓、摊棚、小桥）；严禁 `fortification_keep`、`dressed_stone_civic`、`2_story`、`3_story` 与 `monumental`（如 14.25m 石砌哨塔） |
| `village` | `<= 10.5m` | `prop_only`、`1_story`、`2_story` | 乡村与领地村庄（一至二层乡村/半木构民居、工坊、客栈、集市摊与乡间小祠）；严禁堡垒主塔、`fortification_keep`、`citadel` 区建筑、大教堂及 `3_story`/`monumental` |
| `market_town` | `<= 16.0m` | `prop_only`、`1_story`、`2_story`、`3_story` | 商贸与行会城镇（半木构与石构商铺、客栈、仓库、市政厅与集市院落）；禁止 `monumental` |
| `fortified_town` | `<= 22.0m` | 全档 | 设防边镇与要塞市镇（哨塔、门楼、瓮城、兵营、城墙与石构市政建筑） |
| `capital_district` | 无上限 | 全档 | 王都与自由港城区（多层城镇建筑、条石市政厅、学院、大教堂、堡垒与纪念性地标） |

未知的语义用 `null` 或空数组，保留待审状态。明确通用的亲和维度写 `["universal"]`，明确不适用写 `["not_applicable"]`，二者都必须单独使用。无空间依附的记录可以在表面和对齐字段分别写 `not_applicable`。不得把未核查的项批量填成通用或不适用。词表无法表达实际用途时，在证据清单提出新值和所需消费者，保留待审。

审计记录含 `qualityIssues` 时，继续填写可核实的语义，但必须保留待审状态并逐条报告修复证据。审核者不得将本地质量清单字段抄进标签侧车。

离线预填按武器库的 `kind`、锻造配方的护甲产出 ID、宿主槽位与目录里的精确用途词生成建议。枚举对应关系见[受控字段来源](../../data/asset_standards/world_role_sources.v1.json)，输出必须属于同一品类词表。无证据或候选冲突留空，禁止从路径、名称或 ID 前缀推断。预填不改变审核状态。展馆与运行时只读同一份生成结果，正式动态选件只用通过逐件审核的记录。

## 接入模式

细分类 `subCategory` 取受控字段 `world.role`。`showcaseGroup` 由 `category/role` 派生，例如 `garment/hair` 或 `biome_wonder/landform`。未判定用途时返回 `null`。这两个投影不允许回填为第二套独立标签。审计文件包含逐行分组，主键、文件名、目录名和历史批次均不参与分组。

| 注册品类 | 机器判定的 `world.integration.mode` |
|---|---|
| `biome_wonder` | [配方](TERRAIN_STAMPS.md)决定 `landform_generator`、`terrain_stamp`、`embedded_landmark` 或 `ecology_cluster` |
| `building`、`complex` | `building_lot` |
| `prop`、`furnishing`、`dish_tableware`、`relic` | `socket`。其中 `pack_hero_avatar_exemplars` 校准包固定为 `preview_only` |
| `flora` | `ecology_cluster` |
| `creature`、`fauna`、`pet` | `actor` |
| `garment`、`weapon_tool` | 分别为 `wardrobe`、`equipment` |
| `vessel`、`weather_curtain`、`narrative` | 分别为 `vehicle`、`atmosphere`、`narrative` |

集成模式描述用途。烘焙路由另由来源模块和配方决定，天气、剧情等系统记录不因带有包围盒就生成实体。

## 里程石示例

`c5_bio_rutted_cobble_verge_milestone` 的局部接入方式来自地貌目录。下列 `world` 展示建议的填写形式，生态和出现频度仍待审核。

```json
{
  "role": "roadside_landmark",
  "biomes": ["steppe_grassland", "emerald_forest"],
  "cultures": ["universal"],
  "zones": ["rural_road", "trade_route", "settlement_edge"],
  "placement": {"surface": "road_shoulder", "alignment": "road_tangent", "slopeMaxDeg": null, "minSpacingM": null},
  "integration": {"mode": "terrain_stamp", "baseProfile": "road_verge"},
  "rarity": "uncommon",
  "settlementTiers": ["camp_lair", "hamlet", "village", "market_town"],
  "storyBand": "prop_only",
  "footprintClass": "small",
  "styleFamily": "neutral_universal",
  "compoundRole": "street_verge"
}
```
