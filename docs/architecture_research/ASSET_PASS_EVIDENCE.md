# 逐件实测收据与批次验收

> **Canonical Spec Index**: [`specs/README.md`](../../specs/README.md) | **Canonical Entry Point**: [`specs/ASSET_PASS_AND_DROPIN_SPEC.md`](../../specs/ASSET_PASS_AND_DROPIN_SPEC.md)

上级入口见[全品类总则](ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md)，与 [Drop-in](ASSET_DROPIN_RECEIPT.md) 共用一份清单。英雄服装按[分骨试衣标准](HERO_WEARABLE_STANDARD.md)交付。完整室内家具行另交 dressingRequest，供实际房间布置核验。

先对照[视觉目标](VISUAL_TARGET_ASSET_STANDARDS.md)确定造型与实拍要求，再把同一版本的实建测量、图片和独立复核意见写进交付清单。收据随包走，不改写运行时描述符。

## 1. 在仓库根目录执行

```sh
node scripts/engineering/check-asset-standard.mjs --pass "$RECEIPT" --json
node scripts/engineering/check-asset-standard.mjs --pass-manifest "$MANIFEST" --json
node scripts/engineering/check-asset-dropin.mjs --manifest "$MANIFEST" --godot-receipt "$GODOT_RECEIPT" --build-dir dist-pages
node --test tests/category-pass.test.js
```

- `--pass` 读一条 JSON。`--pass-manifest` 读同一批次的完整 JSON，先用 [drop-in 清单验证器](../../scripts/engineering/lib/asset-dropin.mjs)核对非空、唯一、精确相等的 ID 集合，再逐行跑相同门禁。两种模式均默认严格，缺证、越界、整批复用图证、混用其他审查模式时退出 1。顶层 `ok` 决定整批结果，跨件故障在顶层 `errors`，单件故障在 `results[i].errors`。`--manifest` 原有功能仍是生产冻结检查。
- 批次清单用 `{version:1, assignedIds:[...], entries:[...]}`。每行在单件字段上加 `packId`、`sourceModule`（仓库内 `src/content/packs/` 下的 JS 模块）、`sourceSha256`（64 位小写十六进制），必要时提供 `zipSource`、`nonphysicalSystem`。交付的实际 ID 必须来自宿主分配。单件测试夹具可使用临时 ID。
- 每行给出 `sourceSha256` 时，`review.sourceSha256` 必须相同。批次的每行都需要这两个摘要，改完源码要重审。
- **分开签收**。第一道门检查数值、侧车、图证和试穿。第二道门用同一份清单查源码摘要、实际构建入口、三档源网格顶点与批次、展馆产物与 Godot 消费回执。物理件还核对严格导出的 GLB、CVOX、元数据与语义材质分布。两道都通过后再按原生产流程做独立 QA、冻结和发布审批。单件 `ok` 不授权改类、放行 Delay 5、覆盖旧变体或发布。
- 宿主保留各档构建记录、测量工具与源基线。第一道门能重算体型比、截面漏水、试穿网格和 PNG 等项目。其余测量如建筑接触面积、动作抖动与关节穿插来自提交的测量值，需对照原始网格或轨迹抽验。签名身份、图片内容与机位是否真实、桌面实际帧时和灯光质量需另审。

规则入口见[品类映射](../../data/asset_standards/pass_and_dropin.v1.json)、[AC31 注册表](../../data/asset_standards/registry.v1.json)、[执行器](../../scripts/engineering/lib/category-pass.mjs)和[正反例](../../tests/category-pass.test.js)。注册表仍拥有 28 个类别。下表覆盖[桌面目录](../../godot/data/full_catalog_registry.json)的 16 类与 3 个交付用途，未新增生产类别。

## 2. 一条收据

下面用已测得的变量拼出一行。`metrics` 中所有数字使用有限 JSON 数值，计数用整数，不接受数值字符串。长度单位米，角度单位度，三维坐标按局部 `[x,y,z]`，包围盒按 `{min:[x,y,z],max:[x,y,z]}`，三轴均需严格递增。

```js
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { evaluateCategoryPass } from './scripts/engineering/check-asset-standard.mjs'

function verifyProp({ evidenceRoot, id, author, measurement, signedReview }) {
  const views = {}
  for (const key of ['front', 'back', 'left', 'right', 'top', 'bottom', 'closeup', 'usage']) {
    const path = id + '/' + key + '.png'
    const sha256 = createHash('sha256').update(readFileSync(join(evidenceRoot, path))).digest('hex')
    views[key] = { path, sha256 }
  }
  const row = {
    id, author, category: 'prop', standardId: 'prop.small',
    metrics: measurement.metrics, fluidContainers: measurement.fluidContainers,
    review: { ...signedReview, views }
  }
  return evaluateCategoryPass(row, { evidenceRoot })
}
```

**身份与审核**。`id` 是精确目录 ID。`category` 与 `standardId` 必须匹配，禁止按文件名猜。每行给 `author` 和 `review:{entryId,reviewer,verdict,views}`，`entryId` 与本件相同，审查人不得是制作者，`verdict` 仅 `pass` 放行。未验填 `unverified`，缺授权或缺宿主填 `blocked`，缺陷填 `fail`，均留在待办。审查人先看各角度与实用姿态，发现问题后修原件、重建、重渲染、重审，再算摘要。不要把旧签收挪给新版。

**图片**。上述 8 个键都要填 `{path,sha256}`。路径相对于收据或清单所在目录，解析符号链接后也必须在该目录内。要求不同的 RGBA8 PNG，短边至少 128 px，非透明面积至少 1%，至少 4 种可见颜色。解码时查 CRC、摘要与重复像素。批内禁止跨件复用同一图文件的摘要。务必保留 1.75 m 对照、同镜前后、机制关键帧及 [Skill 23](../voxel_v3_skills/23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md) 专项特写。`usage` 展示实际动作、握持、穿身或摆放。镜头图集需从原始分视图导出证据，不能给 8 个键填同一张合图。

**实体的 `metrics` 字段**。以下是字段形状示例。数字仅供了解单位，交件时必须替换为本件实测。

```json
{
  "voxelSizeMeters": 0.008,
  "grid": [32, 24, 32],
  "visibleBaseColors": 18,
  "lods": [
    { "vertices": 14480, "drawCalls": 2 },
    { "vertices": 5780, "drawCalls": 2 },
    { "vertices": 1620, "drawCalls": 1 }
  ],
  "voxelCount": 4540,
  "materials": [
    { "material": "timber", "voxelCount": 4200 },
    { "material": "brass", "voxelCount": 340 }
  ],
  "floatingVoxels": 0,
  "bakedWaterVoxels": 0,
  "fluidContainerCount": 0,
  "boundsM": { "min": [-0.12, 0, -0.12], "max": [0.12, 0.18, 0.12] },
  "placementM": [0, 0, 0],
  "supportGapM": 0
}
```

逐件比较旧目录格距，禁止降粗。`grid` 为 X/Y/Z 格数，各轴、可见基色和格距下限查对应 AC 标准。LOD0/1/2 均需正顶点、正批次，顶点逐级减少，各档均受批次上限约束。源模型与图集合面后的导出统计分开保存。`materials` 按非空体素的实际材质键汇总，不能拿调色板长度代替。严格按[语义材质表](semantic_material_table.json)和显式别名解析，不接受未登记键、`unknown_solid`、`matte_voxel`、液体占位材质、重复键或计数之和不等于 `voxelCount`。源格颜色高字节只存从 1 开始的局部材质索引。

| 交付类别 | 明确的 standardId 示例 | 米/格上限 | LOD0 顶点上限 | 批次上限 |
| --- | --- | ---: | ---: | ---: |
| building | building.standard | 固定 0.0625 | 常规 340000，小型 275000 | 6 |
| complex | building.complex | 0.08 | 340000 | 6 |
| prop、dish_tableware、relic | prop.small、prop.dish_tableware、prop.relic | 0.008 | 80000 | 3 |
| furnishing | furnishing.interior | 0.020 | 210000 | 4 |
| creature、fauna、pet | creature.monster、creature.fauna、creature.pet，也可用相应的细分种属 | 0.025，坐骑 0.016，禽类 0.022，登记巨兽 0.036 | 300000 | 36 |
| flora、biome_wonder | flora.botany、flora.biome_wonder | 0.050 | 350000 | 4 |
| weapon_tool | weapon.melee、weapon.ranged、weapon.staff、weapon.tool | 0.010 | 90000 | 4 |
| vessel | vehicle.vessel、vehicle.land、vehicle.airship | 0.040 | 180000 | 10 |
| weather_curtain | surface.weather_curtain | 实体预览 0.080 | 120000 | 4 |
| garment | 按库存槽选 garment.upper 等 | 0.010 | 90000 | 4 |
| narrative | surface.non_physical | 纯数据无格距，实体预览按 prop.small | 纯数据 0 | 纯数据 0 |
| races_classes | humanoid.body | 固定 0.010 | 135000 | 24 |
| hair | component.hair | 0.010 | 45000 | 4 |
| ui_icon | 绑定 sourceEntryId 的衍生图，单件检查 | 256、64、32 px | 不适用 | 不适用 |

已登记的 17 个种族身体与 16 个误归头饰的发型按[种族档案](../../data/characters/race_appearance_profiles.json)及[槽位表](../../data/characters/slot_mapping.json)精确分流。共用入库清单时分别写 AC 类 `humanoid_body` 与 `appearance_component`，单件也可写 `races_classes` 与 `hair`。目录中的职业道具仍按其实际类别送检。`ui_icon` 只检查衍生物，不能替代源实体通过资产入库。

## 3. 空壳与专属测量

实体顶层必须给 `fluidContainers` 数组，长度等于 `metrics.fluidContainerCount`，无容器也交空数组。已有目录标记、`hasFluidContainers`、`features` 含 `dry_fluid_container`、水端口、船壳、杯碗瓶桶均须非空。杯碗瓶桶按实际 `subType` 写 `mug_cup / bowl / bottle_flask / bucket_vessel_prop`。每个容器的 `id` 唯一，`closedShell:true`、`initialMass:0`，`capacityLiters` 与 `rimHeightM` 均为正数。`inlet`、`outlet`、`overflow` 三个局部点在 `innerBounds` 内。容量不超过内包围盒与实测连通空腔。

每个容器交 LOD0 局部裁剪 `slices[y][z]`，每行是沿 X 排列的字符串，`#` 实心，`.` 空格。各轴至多 256 格，最底层 y=0，最高层为液体溢出前的最后一层，`openingCell` 用裁剪内整数格点。六邻域从开口向下和横向遍历，连到侧边或底部即拒绝。以 0.01 m 格距的 9 mL 小腔为例，截面字段如下。

```json
{
  "slices": [
    ["#####", "#####", "#####", "#####", "#####"],
    ["#####", "#...#", "#...#", "#...#", "#####"]
  ],
  "openingCell": [2, 1, 2]
}
```

其余要求按下表追加。除明确写出顶层的字段外，均在 `metrics` 内。

| 类别 | 必填测量 |
| --- | --- |
| prop、dish_tableware、relic、furnishing | `boundsM` 内有 `placementM`，`supportGapM=0`。家具另交交互。 |
| furnishing、vessel | 顶层 `atomicSpec:{version:1,ports:[{id,contactLocal}]}`，端口非空，接触点在 `boundsM` 内。以实测接触点补充收据，不要改动游戏侧车协议。 |
| vessel | `kineticParts`、`sweepSamples` 为正整数，`sweepCollisions=0`。水上船只再交 `walkableDeckM2>0`、`hullLeaks=0`、`boundsM` 内的 `buoyancyCenterM` 和空壳。 |
| weapon_tool | `boundsM` 内的 `gripM`、正数 `gripPoseFrames`、`clippedFrames=0`、`gripSlipM=0`。 |
| flora | `boundsM` 内的 `rootM`，`foliageClusters>=2`，`rootDriftM / flatLeafSheets / sphericalCrowns` 均为零。 |
| biome_wonder | `groundContacts>0`，`ovalDisks / halfCylinderCliffs` 均为零。 |
| weather_curtain | 顶层 `previewAdapter` 和 `weatherProfile.mode`，按 [AC 表面规则](../../data/asset_standards/surfaces.v1.json)选择。`solidFillRatio` 在 0–0.35，`opacity` 在 (0,0.85]，`windResponseM>0`。 |
| narrative | 顶层 `nonphysicalSystem:"story_data"`、非空 `previewAdapter` 与 `executableState`。无预览的纯数据记录省略 `metrics`，顶层 `meshCount` 和 `voxelCount` 均为零，保留具名复核。目录已有 GLB 预览的记录仍交 `metrics` 与全套预览图。 |
| hair | 顶层 `mountSlot:"hair"`、`bone:"head"`、`variants` 至少含 `hair.default / hair.under_hat / hair.under_helmet`。`headwearPoseFrames>0`，`scalpHoles / headwearIntersections` 均为零。 |
| ui_icon | 顶层 `sourceEntryId` 等于本行真实目录 `id`，`resourceKey` 非空，`projection:"orthographic"`，`yawDeg` 40–50，`pitchDeg` 25–36，`bakedTextCount / bakedOverlayCount` 均为零。`review.views` 改用 `"256" / "64" / "32"`，分别验证方形原图与两档缩略图的尺寸和透明边缘。 |

## 4. 建筑与巨构

普通件与复杂建筑都交顶层 `worldgenSurvey`，沿用[世界生成协作规范](WORLDGEN_ASSET_COOPERATION_SPEC.md)的局部米坐标。先核对同一来源、变体和导出比例，连同原始测量表归档。

- `boundsM` 包住建筑与所有外挑，`floorYM` 为首层楼面。`bearingLoopsXZ` 是非空外环数组，`voidLoopsXZ` 是庭院孔洞数组。环按序列出至少三个 `[x,z]` 点，不重复首点。检查退化、交叉和超界。
- `supports / belowGrade / overhangs` 均是数组。每项含唯一 `id`、`polygonXZ`、`minY`、`maxY`，范围在总包围盒内。`supports` 非空，支座跨过首层并且 `groundGapM=0`。允许埋入区不能高出首层。每件外挑给正 `projectionM`，不得大于外挑轮廓最大轴向尺寸。另交 `metrics.overhangCount` 对数，`unaccountedOverhangs=0`、`unsupportedVoxels=0`、`bearingContactAreaM2>0`。
- `entries` 每项含 `id,primary,thresholdM,normalXZ,widthM,heightM,blockedVoxels`。至少一处主入口，槛点在包围盒内，水平法线为单位向量，净宽高至少 1.25 × 2.25 m，阻挡格数为零。`warmWindows` 每项含 `id,centerM,widthM,heightM,recessM,emissivePartId,blockedVoxels,unlitEmission,litEmission`。玻璃与发光部件独立，退进至少 0.01 m，关灯与挡窗格为零，开灯有正发光量。`metrics.windowCount` 不小于暖窗数。缺暖窗或缺入口的特殊件单列待审，不能补虚构构件。
- `metrics` 中 `uniqueColors>=2000`，`reliefVoxels / paintedVoxels` 均为正，`flatFacadeCount=0`，常规件至少 95000 顶点，小型至少 35000。已有目录优先读其 `sizeClass`。另交 `storeys>=1`、`storyHeightM>=3`、`ceilingHeightM>=2.6`、`levelsDisconnected=0`。多层追加 `stairSteps>=12`、`stairWidthM>=0.9`、`0<riserM<=0.21`、`treadM>=0.24`、`headroomM>=2`。
- 本项核对测量表内几何一致性。地形承载求解、拼接、支座与空洞实际关系、旧新同档回归和现场步行仍按原规范分别复验。

## 5. 解剖、眼部与动作

字段均在顶层的 `anatomy`、`eyeSockets` 与 `motion`，完整样例可读测试里的 `living()`。优先用实际种属的专用 `standardId`，例如骑乘四足选 `creature.quadruped.mount`，鸟类选 `creature.avian`。

1. `anatomy.bones` 列实际无重名的骨，含 `root`。`detachedParts / jointGaps / buriedEyes / duplicateEyes` 必须为零。非人形填写 `species,archetype,lengthMeters,heightMeters,gumBleedVoxels,detachedJawVoxels`，后两项为零。按 [AC 生物表](../../data/asset_standards/creatures.v1.json)追加物种规定的 `withersMeters,bellyToWithersRatio` 和 `motion.restPolicy`。蛇形至少七骨，浮游至少三骨。
2. `eyeSockets` 是实测眼部数组，按眼填写 `id,position,facing,recessDepthV,catchlights,exposedCorneaVoxels,irisHex,pupilFillRatio`。每眼眶深一格，单高光，露出角膜数量为正，总量不超过 `eye_cornea` 用量，另须 `eyelid_skin`。虹膜相对亮度至少 0.35，瞳孔占比 (0,0.62]，朝向单位向量需符合物种。仅登记无眼 ID 可以交空数组，此时给 `anatomy.eyelessReason` 且无角膜。人形每眼另填 `widthV=4,heightV=2,backingDepthV>=2`。
3. `motion` 的 `sampleHz>=30`、`frames>=sampleHz`、`movingBones>0`，`limitViolations / intersections` 均为零。`actions` 列出已采样动作名，普通生物覆盖 `idle,move,rest,attack`，四足覆盖 `idle,walk,run,rest,attack`，鸟类覆盖 `idle,rest,fly,preen,attack`，人形覆盖 `idle,walk,raise,step`。承重双足、四足、鸟类与人形追加 `idleRootDriftM<=0.003,idleLegJitterDeg<=4,idleLegVelocityDegSec<=25,kneeSignFlips=0`。
4. 四足 `anatomy.cannonVoxels` 达到物种下限，`ellipsoidRings / steepNeckSlices` 为零。`motion.gallopPhases` 按 FL、FR、BL、BR 交四个周期相位，左右最小相差 0.05 周期。鸟类 `motion` 另交 `restLegFoldDirection:"backward_z_fold"`、`feetAheadOfChestFrames=0`、`restVisibleTibiaRatio<=0.15`、`abs(idleWingWristDeg)<=45`、`preenWingDeg>=10,preenHeadDeg>=15,flyFlapDeg>=25`。
5. 人形 `anatomy` 按[人形契约](../../data/asset_standards/humanoids.v1.json)交 20+5 骨与 `sockets`，`closedEyeLeaks / weldedOuterVoxels` 为零，顶层交通过 `validateExpressionSpec` 的 `expressionSpec`，材质含 `skin_living`。用裸足到颅顶的 `soleYM,chinYM,headCrownYM` 重算头身，和宿主旧版 `baselineStatureM` 相差最多半格。标准成年人 7.8–8.0 头身，登记异族需匹配 `rigProfileId`，按种族标尺另审。

## 6. 服装实穿

`garment` 行提供顶层 `hostSlot` 和完整 `wearable`，含同一 `id`、`hostSlot`、`mountSlot`、`layer`、`rigSchema`、`cageId`、`voxelSizeMeters`、`occludesBodyRegions`、`wearableParts:[{bone,voxels}]`。需要猫耳宿主时在行上给 `ears:"feline"`。用[真实样衣构造器](../../src/avatar/hero/HeroOutfits.js)确定细部结构。七个标准库存槽与 AC 对应如下。

| hostSlot | standardId |
| --- | --- |
| headwear_hat | garment.headwear |
| face_accessory | garment.face_accessory |
| upper_outfit | garment.upper |
| lower_outfit | garment.lower 或 garment.lower.split |
| footwear_shoes | garment.footwear |
| cloak_backpiece | garment.cloak |
| waist_ornament | garment.waist |

中立外观与分骨穿身可因关节内侧留面产生不同拓扑。将实际普通展示的三档计数写入 `metrics.lods`，外露格颜色数写入 `metrics.visibleBaseColors`，另将试穿实测的 `{vertices,drawCalls,visibleBaseColors}` 写入 `metrics.fittedLod0`。省略后者表示两种计数一致。两侧各自执行单件预算，体素总数和各语义材质数量必须相符。

审查会调用[实际穿戴门禁](../../scripts/engineering/check-hero-wearable.mjs)，构建人形、解析分骨、检查遮挡与姿态，再核对可见衣料体素总数、逐材质计数、颜色数量、LOD0 顶点及批次。试穿单件不等于七件同穿或跨种族全矩阵通过。只交静态展台图、未提供完整体素、穿身时实际超预算、没有已登记 AC 子类的扩展槽，均不能签收。实穿样片仍需前后左右、俯仰、接缝与动作特写，按崩坏帧和受影响槽位记录问题。

## 7. 衍生图标单独验入库

`ui_icon` 不进入实体 pack 清单。先对上文的单件收据执行 `--pass`，再验证发布图集和真实消费入口。使用收据及输出的绝对路径。

```sh
node scripts/engineering/check-asset-standard.mjs --pass "$RECEIPT" --json
godot --headless --path godot --script res://tests/headless_icon_dropin.gd -- --entry "$RECEIPT" --out "$RESULT"
node scripts/engineering/check-ui-icon-dropin.mjs --entry "$RECEIPT" --godot-receipt "$RESULT"
node --test tests/ui-icon-dropin.test.js
```

只有最后的图标检查同时返回 `ok:true` 和 `admitted:true` 才记录衍生图标入库。源实体的实建、原始渲染与独立审图仍要分别核对。

1. `id` 和 `sourceEntryId` 必须同为[桌面目录](../../godot/data/full_catalog_registry.json)中的唯一源 ID。`resourceKey` 必须是[图标清单](../../godot/assets/ui/atlas/icon-manifest.json)中的真实 `assets` 键。源 ID 必须等于该键，或在清单中明确登记 `aliases[sourceEntryId] = resourceKey`。不按中文名、相似拼写、通用武器类别或默认长剑猜对应关系。
2. 按当前图集的 `renderSpec` 出图，正交偏航 45°、俯角 35.264°。在 256 px RGBA8 母图上每次将 2×2 像素归并为 1 像素。Alpha 取均值四舍五入，RGB 以各像素 Alpha 加权平均并四舍五入，透明像素 RGB 归零。第一次缩到 128 px 后必须逐像素匹配发布图块，再连续缩到 64 和 32 px 比对两张复核图。可复用[检查器](../../scripts/engineering/check-ui-icon-dropin.mjs)导出的 `halfIcon(rgba, size)`。目前的收据格式只签收图标基色页，不涵盖染色蒙版。
3. [无头检查](../../godot/tests/headless_icon_dropin.gd)调用[运行时助手](../../godot/scripts/atlas_icon_helper.gd)的 `has_item_icon / resolve_icon_id / get_item_icon`，对比源 ID 与规范键得到的缓存对象、裁剪区和消费纹理的实际像素。Node 复算收据、注册表、脚本、清单、页面和图块摘要，核对 [Web 清单](../../public/art/atlas/icon-manifest.json)和 Godot 清单一致、页面文件相同、矩形无重叠或越界、可见像素数正确。换图、重打包或改了任一输入后都要重新取回执。

### 只验证已有图块的读取

```sh
RESULT="$(mktemp)"
godot --headless --path godot --script res://tests/headless_icon_dropin.gd -- --probe wpn_greatsword --out "$RESULT"
node scripts/engineering/check-ui-icon-dropin.mjs --probe wpn_greatsword --godot-receipt "$RESULT"
```

该探针只验证指定图块能被取到，始终返回 `admitted:false`。本次基线有 756 个图标键、108 个别名和 2801 个桌面目录 ID。`boundSources` 统计目录 ID 在两种明确映射中能到达规范图块的数量，当前实测为 0。旧图标可按自身键读取，仍缺与目录实体的对应关系。后续拿到宿主确认的映射及相应的实审图片后，再按单件路径验收。
