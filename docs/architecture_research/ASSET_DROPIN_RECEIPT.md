# 资产 Drop-in 验收

> **Canonical Spec Index**: [`specs/README.md`](../../specs/README.md) | **Canonical Entry Point**: [`specs/ASSET_PASS_AND_DROPIN_SPEC.md`](../../specs/ASSET_PASS_AND_DROPIN_SPEC.md)

上级入口见[全品类总则](ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md)。同一清单的 [Pass 收据](ASSET_PASS_EVIDENCE.md) 与[试衣契约](HERO_WEARABLE_STANDARD.md)另行验收。

一批候选资产应同时通过品类 Pass 和 Drop-in。Pass 核对标准、实测数值与独立审图。Drop-in 逐条核对已上架源码、展馆的实际构建和 Godot 的实际消费。两项都通过后，再按仓库的收件与发布流程办理。 [统一资产标准](../voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md) [生产流程](../PRODUCTION_WORKFLOW.md)

## 收件清单

在本地记录派工时锁定的 `assignedIds`，并为每个 ID 写一行 `entries`。ID 必须与启用包的 `entry.id` 一致，`sourceModule` 从仓库根目录起写。`sourceSha256` 使用交付源码原始字节的 SHA-256，保留大小写和换行。`category` 使用统一资产标准注册表中的字面值。视觉证据相对于清单所在目录存放。 [注册表](../../data/asset_standards/registry.v1.json) [品类 Pass 规则](../../data/asset_standards/pass_and_dropin.v1.json)

以下为单件投放验证示例，使用真实牧车源码。接收生产包时，在同一条记录补齐 `standardId`、`metrics`、`review` 及品类所需字段，并运行 Pass。 [牧车模块](../../src/content/packs/furnishings/at4_09_splitjaw_overturned_cart.js)

```json
{
  "version": 1,
  "assignedIds": ["qst_splitjaw_overturned_cart"],
  "entries": [
    {
      "id": "qst_splitjaw_overturned_cart",
      "category": "vessel",
      "packId": "pack_c12_quest_bespoke_props",
      "sourceModule": "src/content/packs/furnishings/at4_09_splitjaw_overturned_cart.js",
      "sourceSha256": "1b745fca6027cb0289de85146107f51a9253fe544bbb913fe62023b3ffa4d3f0",
      "worldPlacement": { "dockSize": "inland", "seed": 1 }
    }
  ]
}
```

如果作者 ZIP 的源码路径与仓库路径不同，在本地记录 `zipSource`。给出独立取得的 `--zip-sha256`，并通过 `--zip-manifest` 指定 ZIP 内的作者清单，默认 `asset-dropin.json`。作者清单支持 `entries`、`items` 或 `exemplars`，每行必须包含 `id` 和 `sourceModule`、`zipSource`、`modulePath`、`file` 中的路径字段。ZIP 检查会读取目录并验证 CRC、文件路径碰撞、精确 ID 集合和各条源码摘要。归档内的代码仅用于校验字节，运行时探针读取候选工作树内已登记的包。

物理条目可以通过 `worldPlacement` 指定正式选择器的参数。未给定的参数从当前目录与规则取值。未给定 `seed` 时依次尝试 0 至 31，记录实际命中的参数。给定 `seed` 时只复跑该值。多个资产可分别记录自己的场景和种子。 [世界目录选择器](../../godot/scripts/seed_catalog_spawner_registry.gd)

| 类别 | 正式选择器 | 可指定的参数（另有 `seed`） |
| --- | --- | --- |
| 建筑与复合建筑 | `pick_building_for_lot` | `district`、`culture`、`footprintXZ`（米） |
| 家具、道具、餐具、遗物 | `pick_interior_dressing` | `roomKit`、`culture`、`count` |
| 植物、奇观 | `pick_biome_nature` | `biome`、`elevationM`、`slopeDeg`、`nearWater`、`count` |
| 生物、动物、宠物 | `pick_wildlife_and_monsters` | `biome`、`timeOfDay`、`dangerTier`、`count` |
| 服饰、武器与工具 | `pick_npc_loadout` | `raceId`、`culture`、`role` |
| 水陆空载具 | `pick_harbor_vessels` | `dockSize`、`culture`、`count`。陆车用 `inland`。 |
| 人物身体、头发 | `resolve_npc_identity` | 只接受正整数 seed，未给时身体从 1 验证登记种族，发型在 1–256 中搜索，禁止指定目标发型强塞结果 |

提交完整物理 furnishing 收据时必须另带顶层 `dressingRequest`。室内小物、餐具、遗物也可显式提交。使用 [真实房间请求示例](../../godot/tests/headless_asset_consumers.gd) 的 Enterable 房间、门洞、楼板、用途、种子与 prefer_baked。SeedPropDresser 实际求解、复验布局与可达性、挂载后查找对应 entry_id、placement_id、building_id、room_id 和非空表面。未摆入的指定件即失败，不得用房内其他道具代替。收据同时绑定布置规则和表面索引。可用 `godot --headless --path godot --script res://tests/headless_asset_consumers.gd` 验证消费者，探针不会授予单件签收。

## 执行顺序

在同一个候选工作树执行。每次修改源码、接线、构建或烘焙产物后，用更新后的快照重跑相关步骤。

1. 通过统一品类 Pass。涉及皮肤、头发、衣装和身体组件时使用注册表中的对应分类，已有 ID 的兼容映射由门禁从角色目录和部位表读取。 [标准门禁](../../scripts/engineering/check-asset-standard.mjs)

   ```bash
   node scripts/engineering/check-asset-standard.mjs --pass-manifest /tmp/asset-dropin.json --json
   ```

2. 按现有审批流程完成候选包登记与懒加载接线。构建完整展馆，Vite 在 `dist-pages/asset-delivery.v1.json` 写入实际输出分块图、源文件依赖摘要和入口页摘要。 [Vite 门禁](../../scripts/build/pack-delivery.mjs)

   ```bash
   npm run build:pages
   ```

3. 导出物理资产时，从真实包描述符构建。现有包可以逐 ID 执行，或用 `--batch --ids` 列出同一候选批的精确物理 ID。先把 `.glb`、`.cvox`、`.meta.json` 写入候选输出目录，再装到该工作树的正式 Godot catalog 路径。选择器使用 `catalog_manifest.json` 或完整注册表中指向的实际文件判断资产是否已烘焙。刷新这两个入口任一实际生效的记录。CVOX 置于 GLB 同目录或 `assets/catalog/cvox/`。新增目录记录时重建 `full_catalog_registry.json`。 [严格导出](../../scripts/export/export-assets.mjs) [Godot 注册表生成器](../../scripts/export/build-full-catalog-registry.mjs)

   ```bash
   node scripts/export/export-assets.mjs \
     --id qst_splitjaw_overturned_cart --pack pack_c12_quest_bespoke_props \
     --mesh-mode atlas --strict-materials --out /tmp/cart-export
   npm run godot:build-registry
   ```

   携带 `wearable` 描述符的新服饰另行导出单件原生实穿侧车。`--file` 读取该条目的 Pass `wearable` 对象。猫耳款在验收清单里同时给 `ears: "feline"` 和导出参数 `--body feline`。默认基体为人耳。输出为 `godot/assets/hero_wardrobe/<id>.json`，常规 GLB、CVOX、meta 继续提供。 [单件侧车导出](../../scripts/export/export-hero-wardrobe.mjs)

   ```bash
   node scripts/export/export-hero-wardrobe.mjs --file /tmp/garment.json --body feline
   ```

4. 为这个清单运行 Godot 无头消费检查。测试调用正式选择器从完整目录取样，核对选中的 ID、包和烘焙件路径，同时使用 `SeedAssetHydrator` 创建节点，关闭临时几何和同类资产回退。收据记录选中该资产的参数、实际读取的导出文件、目录、规则与脚本摘要。携带 `wearable` 的新服饰还须完成 Godot 单件原生实穿。已有 GLB 资源若需重新导入，使用 `godot --headless --path godot --import --quit`。 [Godot 验证脚本](../../godot/tests/headless_asset_dropin.gd)

   ```bash
   godot --headless --path godot --script res://tests/headless_asset_dropin.gd -- \
     --manifest /tmp/asset-dropin.json --out /tmp/asset-dropin-godot.json
   ```

5. 执行 Drop-in。ZIP 交付一并给出 ZIP 与独立摘要。工作树内制作的本地候选直接传清单。结果为 JSON，所有必验链路通过时 `ok` 为 `true`。空清单、缺少凭据、任一条失败都会以非零状态退出。 [Drop-in 命令](../../scripts/engineering/check-asset-dropin.mjs)

   ```bash
   node scripts/engineering/check-asset-dropin.mjs \
     --manifest /tmp/asset-dropin.json --godot-receipt /tmp/asset-dropin-godot.json
   ```

   ```bash
   node scripts/engineering/check-asset-dropin.mjs \
     --manifest /tmp/asset-dropin.json --godot-receipt /tmp/asset-dropin-godot.json \
     --zip /tmp/received.zip --zip-sha256 "$received_zip_sha256" \
     --zip-manifest evidence/routing_manifest.json
   ```

## 收据判读

- `source` 表示提交的真实模块必须在启用包的导入依赖中，且落地字节与清单一致。W7 `w7_flora_c9_har_emerald_honey_melon.js` 这类未被入口导入的独立文件，即使旧条目仍可搜索，也会在此失败。
- `runtime` 通过真实懒加载描述符构建 LOD0，由 Node 的 V8 覆盖率确认该条目确实执行了交付模块里的函数，再检查实际渲染对象与体素捕获。如果清单带 `metrics`，逐档核对可见网格的 LOD 顶点与 draw call 数，并在导出阶段对照 CVOX 的尺寸、体素尺度、材料与体素计数。
- `runtime.wearable` 调用展馆的 `buildWearablePreview` 和实时条目的 `buildVisual({ mode: "wearable" })`。核对源描述符、规范槽和同 ID 的可见实穿网格。身体笼服饰同时核对 Pass 里的描述符和选定耳型，实测站立、抬臂、迈步与跨步的净空。旧件可以继续用原生挂点缓冲或身体笼试穿。静态旧服饰、展馆临时转换、穿戴缺口与无法挂载的专用槽均拒收。当前人形身体笼缺少左右角挂点，Godot NPC 衣着选择器缺少手套库存槽。 [展馆实穿](../../src/avatar/WearablePreview.js) [槽位映射](../../data/characters/slot_mapping.json)
- `showcase` 读取 `asset-viewer.html` 当前引用的索引和分块。入口页、包清单、包源码依赖或任一相关分块的字节发生变化都要重新构建。物理条目必须出现在默认展馆列表。穿戴条目还须在展馆分块包含实穿入口，入口及其源码依赖摘要须对应当前工作树。
- `worldPlacement` 证明完整目录的正式选择器能返回交付的精确 ID 和包。地块选择同时检查建筑能放入地块，NPC 衣着选择同时检查实际分配的槽与展馆一致。选中的 GLB 和 meta 路径须与实例实际读取的文件相同。人物身体与发型分别比对 NPC 身份和配方中的 raceId、hairstyleId，五份角色数据摘要同时绑定。独立头部仍无选择入口。 [Godot 世界目录](../../godot/scripts/seed_catalog_spawner_registry.gd)
- `heroFit` 用于携带 `wearable` 的新服饰。核对 Godot 实际消费的单件侧车摘要、同一身体笼和耳型、唯一一件 Pass 服饰以及四个正式姿态。Godot 的运行结果须与展馆的拟合体素数量和占用哈希匹配，侧车的净空参考值与展馆实测一致。 [Godot 原生试穿](../../godot/scripts/hero_wardrobe.gd)
- `godot` 和 `export` 要求正式注册表存在相同 ID、包和原始类别，实际实例至少有一个网格面组。GLB、meta 和 CVOX 必须与严格导出摘要和本次 Godot 收据一致。旧 meta 缺少源依赖或严格材质摘要时，按第 3 步重导。
- 非物理条目显式填 `nonphysicalSystem`。目前 Effect 有 `weather_fx`、`water_weather_fx`、`avatar_expression`，UI 有 `polity_ui`、`wardrobe_ui`、`marine_encounter`，Data 有 `story_data`、`layout`。未登记的虚拟槽会明确拒收。JS 与 Godot 必须对同一 ID 返回同一路由、目标和依赖能力。世界网格与放置关闭，展馆可保留预览。这份回执核验路由解析，特效播放、界面打开与数据执行需要各自的消费者实测。 [JS 路由策略](../../src/core/asset_runtime/WorldAssetPolicy.js) [Godot 路由消费者](../../godot/scripts/content_resolver.gd)

`node --test tests/asset-dropin.test.js` 定向检查实际 Vite 分块、真实懒加载样件和拒收路径。测试内的最小 Godot 收据夹具用于核验格式和摘要。候选交付仍须由第 4 步生成实际 Godot 收据。 [Drop-in 回归测试](../../tests/asset-dropin.test.js)
