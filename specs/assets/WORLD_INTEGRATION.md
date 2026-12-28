# 世界资产接入与全库验收

[规范索引](../README.md) / [标签词表与回填](WORLD_TAGS.md) / [地貌与地形印章](TERRAIN_STAMPS.md) / [角色与穿戴](CHARACTER_AND_WARDROBE.md)

## 数据来源

唯一键是启用包的 `entry.id`。保留当前合法 ID，历史别名只用于读取旧引用。全量表按 ASCII 升序排列，每个 ID 恰好一行。当前 Round 6 目标是去重后的 2,934 项，后续增删按实际目录计算。云端以本批提供的预填表为唯一任务清单。缺行、多行、重复、旧 ID、跨包串件均退回。

| 数据 | 维护方 | 依据 |
|---|---|---|
| ID、品类、来源包、包围盒、格距、原有标签 | 本地导出器 | [完整注册表](../../godot/data/full_catalog_registry.json)，与启用描述符逐项比对 |
| 地貌尺度、生成参数和局部接入方式 | 地貌编译器与逐件审核 | [配方目录](../../data/worldgen/landforms/catalog.v1.json)，保留来源标签和判定理由 |
| 用途、适用区域、依附方式和稀有度 | CLOUD-R6-A 逐件填写 | [世界标签](WORLD_TAGS.md)及[受控词表](../../data/asset_standards/world_tag_dictionary.v1.json) |
| 三角数、LOD、语义材质、承重轮廓、端口、碰撞、穿戴结果 | 制作与验收工具 | [分品类制作与接入标准](../ASSET_PASS_AND_DROPIN_SPEC.md)及[世界生成配合规范](../WORLDGEN_ASSET_COOPERATION_SPEC.md) |
| 内容哈希、资源路径、烘焙回执、运行时加载结果 | 构建管线与消费者 | [烘焙入口](../../scripts/export/bake-world-catalog.mjs)及对应消费端验收 |

包围盒是导出描述符的本地 XYZ 尺寸，单位米。不得从包围盒推断地貌的真实尺度。模型坐标以 +Y 向上，XZ 为水平面。场景位置、朝向、种子和相邻约束由引擎决定。水容器保持密闭空壳，初始水质量为零。保留承重、净空、入口、交互锚点以及动力学侧车。

## 建筑接地融合与底板禁令（Layer 4 冻结规范）

1. **禁止烘焙有机地面底板（`apronOrganicAreaM2 == 0`）**：所有新制作或返修的 `building`、`complex` 与 `biome_wonder` 资产严禁在建筑外围铺设扁平的草地（`foliage`）、泥土（`soil`）、沙砾（`sand`）或雪地（`snow`/`ice`）微缩底座。绿植与泥土仅允许出现在抬高的花箱、窗台盆栽、花架或攀墙藤蔓中，不得作为地面层矩形草坪/沙盘底板烘焙进建筑网格。
2. **强制地下石砌基座裙边（`minY <= -0.375m`）**：所有未来建筑必须在建筑外墙底部向下延伸至少 `6–8` 个体素的石砌/条石基座裙边（本地坐标 `minY <= -0.375m`），同时保持入口门槛高度在 `0.0m..0.1875m`（含踏步），避免在山地与起伏世界地形上出现悬空边角。
3. **入口门洞侧车契约（`doorPortals[]`）**：所有可进入或半开放建筑必须输出结构化 `doorPortals[]` 侧车（含 `at`、`outwardNormal`、`roomArchetype` 与 `interiorTier: "seamless" | "instanced_cell" | "modular_landmark"`），以便世界生成管线自动对接坡道踏步、接地融合贴花与室内空间切换。
4. **导出期检测与存量兼容**：导出管线（`scripts/export/export-assets.mjs` / `scripts/export/bake-catalog.mjs`）自动对 `y <= 0.375m` 的无遮盖外围体素输出 `baseApronMeta`（含 `hasExteriorApron`、`apronAreaM2`、`apronOrganicAreaM2`、`apronThicknessM`、`dominantApronMaterial`、`minY`、`suggestedSinkM`），并提供可选 `--strip-organic-apron` 在保留室内地面、石砌门槛与踏步的前提下安全裁切存量有机底板。

## 未修质量问题优先阻断

[质量清单](../../data/asset_standards/quality_findings.v1.json)按 ID 汇集有效问题，每条包含 `assetId`、`ruleId` 和 `message`。问题件继续参与全库回填，保留设计用途和模式，注册表烘焙路由固定为 `quality_blocked`，清空世界网格和元数据路径。此规则优先于校准、地貌配方及常规实体路由。报告的 `qualityBlocked` 按资产去重，逐行 `qualityIssues` 保留全部问题。即使已填完标签，问题件也必须保持 `pending_cloud_review`。对应缺陷修复、原门禁复验通过、质量清单和注册表重新生成后才允许标为已审。严禁通过删除清单、修改分类、伪造标签或手改生成文件放行。

## 全量交接

从仓库根目录执行。以展馆、Rust 和 Godot 共用的 `godot/data/world_asset_pool_v1.json` 为交接底稿。先检查生成结果与注册表、配方和逐件审核侧车一致。旧的 `artifacts/round6/world-tags.prefill.json` 可能过期，单独执行 `--prefill` 也不会保留先前的审核结论。

```sh
npm run eng:world-tags
node scripts/engineering/check-world-tags.mjs \
  --input godot/data/world_asset_pool_v1.json \
  --report artifacts/round6/world-tags.audit.json
```

预填文件遵循[侧车 Schema](../../data/asset_standards/world_integration.v1.schema.json)。审计文件记录注册表摘要、各字段待补数以及逐 ID 的包、原始生态和文化、接入模式、缺失字段与错误。未知语义保持空值，状态为 `pending_cloud_review`。结构审计成功表示可交接。只有 `complete: true` 表示全库标签已审。结构错误时进程返回非零，本次不写预填表。

云端交回同形状的 `world-tags.reviewed.json`，另附按 ID 的证据清单，分别列出标准条款、实测值、证据路径、发现、修复和复验结果。无法判断的记录保留原 ID 和待审状态，标明缺少的证据。地貌分类异议单列，修正上游逐件决策并重新编译后再核对。禁止在标签文件伪造测量值或覆盖生成路由。

```sh
node scripts/engineering/check-world-tags.mjs \
  --input artifacts/round6/world-tags.reviewed.json \
  --report artifacts/round6/world-tags.final-audit.json --strict
```

严格模式要求所有记录完整且为 `reviewed`。合入时按 `assetId` 将逐件复核通过的记录写入 `data/asset_standards/world_tag_reviews.v1.json`，保留未变的已审记录。源资产或占地变化后必须重审。执行 `npm run godot:world-pool` 重新生成共享池，再执行 `npm run eng:world-tags -- --strict`。禁止手改投影文件、跳过待审项或仅以结构审计作为发布验收。

标签审查、配方审核、资产制作质量、实际烘焙和场景验收分别留存结果。任何一项都不能代替其余验收。完成相应验收后，烘焙入口可通过 `--tags <file>` 读取同一份侧车。校准件始终禁入场景，宏观原型只参与地貌生成。其他资产仍需符合各自消费者和接入规则。
