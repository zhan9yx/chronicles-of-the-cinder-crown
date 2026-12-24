# 地貌尺度与地形印章

[世界接入](WORLD_INTEGRATION.md) / [地貌 Schema](../../data/worldgen/landforms/recipe.schema.json) / [算法与材质词表](../../data/worldgen/landforms/archetypes.v1.json) / [逐件配方](../../data/worldgen/landforms/catalog.v1.json)

## 先确认作品表达的真实对象

每件 `biome_wonder` 必须有且仅有一条对应配方。源包、标签、展馆包围盒和判定理由分别记录在 `evidence.packId`、`sourceTag`、`previewBoundsM`、`rationale`。云端逐件核对，遇到异议附真实 ID、建议分类及画面或结构证据。禁止按模型尺寸、顶点数、体素格距或名称批量决定尺度。

| `scaleSemantic` | 作品与尺度 | 接入约束 |
|---|---|---|
| `landform_prototype` | 火山口、海岸群岛、冰川裂谷等展馆微缩沙盘 | `previewOnlyMesh: true`。世界标签固定 `landform_generator`。注册表走 `landform_recipe`，世界 GLB 和元数据路径均为空。禁止铺放、放大或重复拼接沙盘 |
| `world_scale` | 人物尺度的里程石、道路构件、孤石、树木和林下群落 | `previewOnlyMesh: false`。在 `integration.mode` 指明局部印章 `terrain_stamp`、嵌地实体 `embedded_landmark` 或生态群落 `ecology_cluster` |

宏观配方提供 `generator`、`worldShape.diameterM`、`features[]`、`materialProfile`、`ecologyProfile`。七种基础算法为 `impact`、`volcanic`、`erosion`、`karst`、`glacial`、`coastal`、`hydrothermal`。直径用米表示，按最小值、最大值排列，范围和算法可选特征来自词表。世界种子、地块和配方决定实际形态。地貌中的水、植被、烟气等分别交给相应系统。展馆 GLB 只供检视。局部配方只声明接入模式，禁止混入宏观生成字段。

## 局部印章验收

[里程石印章](../../data/worldgen/stamps/c5_bio_rutted_cobble_verge_milestone.json)的局部 XZ 网格为 71 × 70，单元边长 0.05 m。沿 `axisXZ` 对齐道路，保留主体，按 `coverage` 选择要写入的地表单元。`heightDeltaMm` 以毫米记录相对高度，`semanticMaterialIds` 记录语义材质。未覆盖单元保持原状。入口和桥面保护区优先，石质铺面禁草。承重底层和主体分开保存，叠合后须还原原资产体素，并保留挂点和交互数据。

```sh
node scripts/export/landform-recipes/compile.mjs --check
node scripts/export/terrain-stamps/extract.mjs --check
node scripts/engineering/check-world-tags.mjs
```

编译器核对逐件决策和来源。提取器只检查已实测并配置提取规则的样件，未提取的印章仍需独立验收。程序化地貌还需验证相同种子可重放、不同种子形态有变化、选址无冲突。离线提取成功不代表场景已经使用该印章。
