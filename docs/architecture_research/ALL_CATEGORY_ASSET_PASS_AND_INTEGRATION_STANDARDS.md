# 全品类资产通过与接入标准 v1

> **Canonical Spec Index**: [`specs/README.md`](../../specs/README.md) | **Canonical Entry Point**: [`specs/ASSET_PASS_AND_DROPIN_SPEC.md`](../../specs/ASSET_PASS_AND_DROPIN_SPEC.md)

2026-12-23，基线 `f21b3abc`。**session_builder 制作，session_qa 独立复验，宿主在候选工作树验证实际接入。** 这份白板只规定门槛，不分配生产 ID，不解冻类别，不批准批改或发布。

## 1. 白板置顶

每个真实 `entry.id` 只签一次同版本交付。缺少任何一关都列为待办。单件能展示、旧文件能导出、目录已有同名项、曾经通过旧测试，均不足以签收新件。

1. **锁范围。** 宿主发精确 ID 集和基线。作者按现有变体和文件归属增量制作。禁止自行扩 ID、降粗、用新壳覆盖精雕原型、新增 three 依赖或顶层构网。跨批次造型变化先用真实单件对比出样，用户拍板后再扩。
2. **通过 Pass。** 测量真实三档网格、局部格、材质、挂点和专项状态。每件交独立视图与实际用途图，QA 逐张看，缺陷修复后重建重拍。批次清单绑定制作者、不同审查人、同一源文件和图证 SHA-256。缺测写 unverified，缺宿主或授权写 blocked，确证失败写 fail，只有 pass 可继续。
3. **接入 Drop-in。** 查 ZIP、路由、启用包依赖、指定模块实际执行、展馆懒分块与默认列表、严格中立导出和 Godot 正式消费者。替代系统查路由，图标走衍生物渠道。拒收未接入模块、同类替代、临时占位与过时构建。缺端口要列出具体能力与责任方，禁止伪造收据。
4. **合流。** 仅宿主维护生产 manifest、包入口、全量目录与世界规则。候选工作树的同一清单通过两关，交互、画面与冻结策略另行核实。任何源码、映射或图证发生变化，重新生成相关证据。合包只交一张下载卡和一个合并 ZIP，保留逐 ID 失败清单和外部 SHA-256。

### 规则归属

- [Skill 21](../voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md) 定义工艺底线，[视觉目标](VISUAL_TARGET_ASSET_STANDARDS.md) 确定风格，[Skill 22](../voxel_v3_skills/22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md) 定义人体和表情，[英雄穿衣标准](HERO_WEARABLE_STANDARD.md) 定义新笼的交付结构与实穿方法，[世界生成配合](WORLDGEN_ASSET_COOPERATION_SPEC.md) 定义建筑与地形局部坐标。
- [品类与消费者表](../../data/asset_standards/pass_and_dropin.v1.json) 覆盖桌面 16 类、人物、发型和 UI 图标 19 种用途。[AC 注册表](../../data/asset_standards/registry.v1.json) 维护 28 类、47 项细则与特殊映射。按实际 standardId 和专属上限取严值。两套分类分别描述运行用途和制作工艺，不新增生产类别。缺映射、缺专属标尺或互相冲突的交付均暂停，交宿主处理。
- [逐字段 Pass 收据](ASSET_PASS_EVIDENCE.md) 和 [Drop-in 清单与命令](ASSET_DROPIN_RECEIPT.md) 为执行附录。审图按 [Skill 23](../voxel_v3_skills/23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md)。手工观察、机检实测和实际消费结果分列。

## 2. 逐品类矩阵

表中预算为米/格上限、单件 LOD0 顶点上限、单档绘制批次上限。k 为千。精雕旧件禁止向上取粗。细分物种、变体、饰品与源模型还要满足各自最小格距、尺寸、颜色和下限。普通实体经同一中立出口，按最后一列验证实际去向。

| 用途 | 格距 / 顶点 / 批次 | 专项通过条件 | 选择或消费入口 |
| --- | --- | --- | --- |
| building | 固定 0.0625 / 340k，小型 275k / 6 | 立面有浮雕与逐格肌理，实测承重环、空洞、允许埋入区、外挑、主入口、暖窗、楼梯 | pick_building_for_lot，地块尺寸与接地复验 |
| complex | 0.08 / 340k / 6 | 同上，逐支座与层间动线复验，细雕单体保留原精度 | pick_building_for_lot，跨段接缝复核 |
| biome_wonder | 0.050 / 350k / 4 | 多点接地、分层岩断面，无椭圆盘和半圆柱峭壁 | pick_biome_nature |
| flora | 0.050 / 350k / 4 | 根锚不漂、至少两簇，禁止球冠与单平叶板，复查逆光和换档 | pick_biome_nature |
| prop | 0.008 / 80k / 3 | 底部支承、真实尺度与持用净空，容器交截面 | pick_interior_dressing，特殊 UI 用 resolve_use |
| furnishing | 0.020 / 210k / 4 | 实测接地、承物面、交互端口、门窗与坐姿净空 | pick_interior_dressing 加 SeedPropDresser 真实房间复验 |
| relic | 0.008 / 80k / 3 | 放置点在包围盒内，底部无空隙，纹饰与发光独立 | pick_interior_dressing |
| weapon_tool | 0.010 / 90k / 4 | 握点在件内，动作用例零滑移、零穿插，第一人称复看 | pick_npc_loadout |
| dish_tableware | 0.008 / 80k / 3 | 实体口沿、底壁、承重点，内容物分离，液体容器空置 | pick_interior_dressing |
| creature | 通用 0.025 / 300k / 36 | 物种解剖、眼与颌、动作极值，登记巨兽可至 0.036 | pick_wildlife_and_monsters，种族身体另行分流 |
| fauna | 通用 0.025 / 300k / 36 | 骑乘类 0.016，禽类 0.022，足底、步相、折翼、休息姿态 | pick_wildlife_and_monsters |
| pet | 通用 0.025 / 300k / 36 | 同种属动作、眼部与挂点，不能整身刚性平移替代关节 | pick_wildlife_and_monsters |
| garment | 新笼 0.010 / 90k / 4 | 单槽分骨，遮挡有证明，单件与整套真身动作、披风背距 | 展馆实穿、pick_npc_loadout、WearableFitter 与 Rust 实穿 |
| vessel | 0.040 / 180k / 10 | 动件扫掠、端口和船壳空腔，水上件加甲板、浮心与漏水检查 | pick_harbor_vessels，陆车 inland |
| weather_curtain | 实体预览 0.080 / 120k / 4 | 预览适配器、模式、透明度、填充率和风响应 | 实体走 pick_biome_nature，效果走 resolve_use |
| narrative | 无网格纯数据 0 / 0，实体预览按 prop.small | 可执行状态、预览和具名复核，禁止虚构实体几何 | resolve_use，核对目标系统和依赖能力 |
| races_classes | 可玩身体固定 0.010 / 135k / 24 | 归为 humanoid_body，20+5 骨、挂点、眼与表情、宿主同身高标尺 | resolve_npc_identity 核对 raceId，再查原 ID 网格 |
| hair | 0.010 / 45k / 4 | 归为 appearance_component，绑定 head，裸发、帽下、盔下三态，头皮无洞 | resolve_npc_identity 核对 hairstyleId，再查原 ID 网格 |
| ui_icon | 256、64、32 px，发布图块 128 px | 真实源 ID、正交透明 PNG、无文字和状态叠层，缩略图逐像素复核 | Web 与 Godot 清单、get_item_icon、图块与源 ID 显式绑定 |

**分流先于原始类别。** 17 个身体和 16 款发型是已有目录中的特定 ID，后者在历史 287 条服装记录内，49 条头饰记录中真实帽饰为 33。禁止按名字正则分流。职业道具仍按原用途。同一资产若经生产策略分到 Effect、UI 或 Data，按准确 nonphysicalSystem 查双端路由，世界实体放置关闭。不能凭清单自选免检。无真实消费者的虚拟槽保持 blocked。

## 3. 交付时最容易出错的四件事

**格与材质。** 实体每个 LOD 都要有可见网格，顶点逐级减少。源格实心索引从 1 开始，局部高字节不能写全局编号。只用[登记材质和显式别名](semantic_material_table.json)。按实际有色格累计，合计等于 voxelCount。拒绝未登记键、猜测映射、unknown_solid、matte_voxel 和静态液体。Strict 导出后的 GLB、CVOX、meta 与清单相互核对。旧件导出成功不可追认为符合新规。

**流体和放置。** 桶、碗、井、池、槽、船壳等交闭合底壁、开口、容量、进出和溢流点，初始液体质量为零。空腔按六邻域检查侧漏与底漏。建筑须有入口净宽高至少 1.25 × 2.25 m、连续支承、外挑实际尺寸和能独立开关的退进暖窗。特殊无窗或无门件交专项审议。场景的承载、碰撞、导航、水动力等由对应运行时重验。

**图证。** 每件提交 front、back、left、right、top、bottom、closeup、usage 八张不同的 RGBA8 原图，短边至少 128 px。图标走专用三档，纯叙事数据走状态回放与独立复核。禁止用拼图复填、重命名、替身或换角度后的空白图。机检查路径、摘要、像素和复用，QA 判断形体、尺度、接缝、材质及操作。动作数据至少 30 Hz 并保留原始轨迹。无头脚本不能签收 GPU 光影、性能或视觉方案。

**入口。** 清单写版本 1、assignedIds、entries，每条包含 id、packId、category、standardId、sourceModule、sourceSha256、author、review、专项数据和适用的 metrics。作者入口须在包依赖图中，且实际构建该 ID 时执行。JS 依赖和产物按字节核对。Godot 校验精确 ID、包、目录路径、实际网格与选择器上下文，禁用临时或同类替补。样衣套装预览和图标探针都不自动转为正式目录条目。

## 4. 宿主执行顺序

从仓库根目录运行。下列变量指向同一候选批次的绝对路径。收件时先在隔离工作树核验 ZIP 来源、SHA-256、CRC、大小写冲突、精确路径和分配集合。审核后的源码才可进入候选构建。源码改动后清单及图证同步更新。

```sh
node scripts/engineering/check-asset-standard.mjs --self-check
node scripts/engineering/check-asset-standard.mjs --pass-manifest "$MANIFEST" --json
node scripts/export/export-assets.mjs --id "$ID" --pack "$PACK" --mesh-mode atlas --strict-materials --out "$BAKE"
npm run build:pages
godot --headless --path godot --script res://tests/headless_asset_dropin.gd -- --manifest "$MANIFEST" --out "$RECEIPT"
node scripts/engineering/check-asset-dropin.mjs --manifest "$MANIFEST" --build-dir dist-pages --godot-receipt "$RECEIPT" --zip "$ZIP" --zip-sha256 "$ZIP_SHA"
```

严格导出逐物理 ID 执行。**导出后、取 Godot 收据前**，按 [Drop-in 第 3 步](ASSET_DROPIN_RECEIPT.md#执行顺序) 安装三件产物、更新目录与适用规则。新衣另导单件实穿侧车。实际有导入需求时只运行 `godot --headless --path godot --import --quit`。图标独立采用 [图标验收](ASSET_PASS_EVIDENCE.md#7-衍生图标单独验入库)，同时要求 ok 和 admitted。外部 ZIP 不省略验签参数。所有门禁保留完整命令、输入摘要、退出码和失败环节。

## 5. 基线见证与放行边界

- 牧车 qst_splitjaw_overturned_cart 在本地测试 ZIP、真实 JS、生产展馆分块、严格三件导出与 Godot inland 选择器间核对成功。三条效果、界面、叙事路由验证成功。上述探针未签收独立美术图证。
- W7 蜜瓜未进入包入口，按源文件不可达拒收。同包件 qst_white_falcon_dry_hold 的通用材质被严格导出拒收。修复这些存量包归各自生产席，禁止给例外放行。
- NPC 身体与发型能重放 33 个配方选择。每个 ID 的严格烘焙及全部实穿组合仍需逐件重验。既有图标键可读，基线目录的显式源 ID 绑定为 0，需核实后逐条补映射。
- 两套英雄衣装的比例、静态占用与采样动作已经单独验证。外形等待用户实看。禁止据此给全部旧衣、所有身材或所有动作打通过标记。
