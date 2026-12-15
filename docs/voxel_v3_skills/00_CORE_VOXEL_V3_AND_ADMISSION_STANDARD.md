# Voxel V3 核心与准入标准

为 1.75 m 人像定标。先写功能与负空间，再雕外轮廓，最后按材质铺色。重做前在 `asset-viewer.html?craft=v3&spin=0` 查同类样板。运行规则在 [VoxelV3Standards.js](../../src/core/VoxelV3Standards.js)，验证在 [check-voxel-v3-admission.mjs](../../scripts/engineering/check-voxel-v3-admission.mjs)。逐条读取 category、baseClass、名称与 ID。文化、宠物和首领包都混有其他类别。

## Tier A V3 画廊准入表

| 类别 | 米/格上限 | X×Y×Z 下限 | 有效色下限 | LOD0 顶点上限 | 绘制上限 | 物理尺度与验收 |
|---|---|---|---:|---:|---:|---|
| `buildings_and_architecture` | 0.0625，巨型 complex 0.08 | 120×90×96 | 24 | 400000 | 6 | 住宅净宽深 ≥7.5×6 m，大厅、商铺、旅店 ≥10×8 m。每层净高 ≥2.6 m，门 ≥1.25×2.25 m。 |
| `small_props_culinary_relics` | 0.008 | 24×12×20 | 16 | 80000 | 3 | 最长边 ≤1.2 m，横向最大跨度 ≥0.06 m。餐盘最长边 ≤0.9 m。 |
| `furnishings_and_interiors` | 0.020 | 32×28×32 | 18 | 250000 | 4 | 最长边 0.35–4 m。床的 Z 向长度 ≥1.8 m。 |
| `creatures_fauna_and_pets` | 0.025，colossal_megafauna 0.036 | 16×22×20 | 12 | 360000 | 36 | 高 ≥0.08 m，最长边 ≤25 m。四足鹿含角高 1.792 m，巨龙翼展 8.672 m。 |
| `flora_and_landforms` | 0.050 | 24×22×20 | 12 | 400000 | 4 | 乔木高 ≥2.5 m，X 和 Z 跨度均 ≥高度的 60%。地貌按世界尺寸标注。 |
| `weapons_tools_and_wardrobe` | 0.010 | 16×48×8 | 12 | 90000 | 4 | 展示态最长边 0.15–2.8 m。服装以 1.75 m 角色的肩、腰和手部挂点试穿。 |
| `vehicles_ships_and_mechanisms` | 0.040 | 42×36×64 | 18 | 180000 | 10 | 最长边 ≥1.5 m。商车宽、高均 ≥1.5 m，深 ≥2.5 m。 |

这些顶点和绘制上限是单件画廊验收值。冻结的 `src/contracts/validators.js` 有更小的运行时上限。旧描述符保留在 `entry.budgetVariant`，用 `entry.buildVisual({contractBudget:true})` 构建原预算版。V3 默认模型和 LOD1 不保证落入旧上限。不要按画廊预算批量铺满世界，进入大量实例场景前另测整帧和内存。

## 公共实现

- 从相对路径引入纯 JS 内核。包内禁止顶层 Three 对象、光滑几何、外部加载器、引擎依赖、表情和带空格的中点。保留 ID、导出、图标、交互与原有预算测试。
- `grid(w,h,d,vs)` 返回 VoxelCraftGrid。单网格各轴 2–256 格，最小步长 0.005 m，超出会被钳制。大体量按局部骨骼拆分，不能用空白画布冒充有效跨度。箱体坐标含两个端点。
- `paint(kind,hex)` 直接传给 box 或 ellipsoid。石墙用 ashlar 的五格分层和错缝，在外侧再砌凸砖形成凹缝。木料用 timber，横切面用 endgrain。plaster 下部压暗，tile 和 thatch 按行错开。金属用 metal 结合材质键，织物用 silk，毛鳞分别用 fur、feather、scale，熟食用 glaze。不要按体素取随机 RGB。
- `strand(g,points,color,r,material)` 逐轴补齐，`drape(g,width,height,point,color)` 双向连织。用 `lathe(g,x,z,[[y,r],...],color)` 回转，`relief(g,x,y,z,w,h,color)` 做双级框。住宅用 windowBay 与 lockRoof。活动件用 rig，先建 root，再建子骨，complete 返回 handle。
- `finish(id,g,ctx,extra)` 走原 AO 贪心网格器，向测试回调交出原始格。用 `upgrade(entry,build,vs,[nx,ny,nz])` 包装生产描述符。填入紧包围盒的实际格数，重新核对碰撞、门洞、插槽。不同姿态不要复制完整模型。

## 数学验收与目检

按 LOD0 实际网格坐标取整求跨度。统计表面可见基色，出现至少 3 格且占可见格 ≥0.03% 才算一种，任何颜色 ≤82%，至少 20% 的可见格与负轴近邻同色。建筑同色平面两个边长都超过 1.5 m 则失败。每个骨骼独立做六邻域遍历并检查父子接触。植被只放行接触最低地面且不超过 180 格的零散花瓣。LOD1 顶点必须非零并少于 LOD0。生产循环只改已有向量，禁止逐帧建数组、对象、材质或几何。

```sh
node scripts/engineering/check-voxel-v3-admission.mjs --exemplars --strict-v3
node --test tests/voxel-v3.test.js
npm run eng:packs
```

审查同类剪影、正侧背面、楼梯到达性与动作穿插。命令通过无法证明物体一眼可辨。纯数据的 narrative 条目不自动放行。保留原合约并交付独立展示模型后才可标为通过。

<a id="v31"></a>
## Tier B V3.1 生产与返修

Tier A 沿用上表、原有全部检查和 `eng:v3-admission`。进行中的波次不改准入条件。新作与返修另交 Tier B 报告。原有 `node scripts/engineering/audit-v3-wave-quality.mjs` 仍可对照首两波。

自由港 31 栋建筑全部取 LOD0 时共 6,316,100 顶点，单遍约 88 个缓冲批次。下表是据此制定的单实例制作预算，需以目标硬件帧时校准。每格依次为目标、警戒上限、阻断上限。严格大于各值分别记 P2、P1、P0，四项取最高级，每件只报一条预算记录。P1 必须修，P0 阻止进入量产场景。构建失败、骨架失效、LOD1 为空或顶点不降均为 P0。

| 生产档 | LOD0 顶点 | LOD1 顶点 | LOD0 批次 | LOD1 批次 |
|---|---:|---:|---:|---:|
| major_landmark | 150000/220000/300000 | 52000/90000/150000 | 3/4/5 | 2/3/4 |
| medium_building | 100000/160000/260000 | 35000/65000/125000 | 3/4/5 | 2/3/4 |
| small_building | 65000/110000/180000 | 22000/45000/85000 | 2/3/4 | 1/2/3 |
| small_prop | 12000/24000/50000 | 4000/9000/20000 | 1/2/3 | 1/2/3 |
| furniture | 30000/60000/120000 | 10000/22000/50000 | 2/3/4 | 1/2/3 |
| creature | 85000/150000/260000 | 30000/65000/115000 | 20/28/36 | 16/24/32 |
| flora | 35000/80000/160000 | 12000/30000/65000 | 1/2/3 | 1/2/3 |
| equipment | 18000/36000/65000 | 6000/14000/28000 | 2/3/4 | 1/2/3 |
| vehicle | 70000/110000/155000 | 25000/45000/70000 | 6/8/10 | 4/6/8 |

- 建筑包名含 grand_freeport、capital_core、landmark 或 ID 含 palace、cathedral、clocktower、auction_hall 取地标。其余 complex 或 XZ 面积 ≥90 m² 取中型，其余取小型。分类沿用 VoxelV3Standards。Tier B 将带 vehicle 标签的 c11_veh_ 统一按载具复核，避免橇车落入小道具预算。不要靠改名换档。
- 对照近景与 LOD1，移除远处不可见家具、屋内细杆、背面花纹，保留门洞、挑檐、天际线和机构主轴。实测 30 栋同屏与常用视距的顶点、批次、内存及帧时。扫描器按真实构建入口复算 AO 贪心面数，批次是单遍材质缓冲估计。每平方米超过 450 次 box 且总数超过 4,000 次列为 P2，盖印数不能代替顶点数。
- 每类交同尺度无色剪影、接地或挂接图、功能演示。拒收只换色的近邻、重复对称功能件及靠屋顶改名的矩形主厅。可进入建筑交 shellSpec 与 shellOnly 或 procedural / hybrid 模式。12% 坡估算缺口 ≤0.20 m 或提交合格坡锚。
- 桌面需真实支撑区，地毯分铺展和收纳，脚底与轮缘按绑定姿态接地。机械逐面检查钟针、轴和传动。几何筛查找风险，人工复核场景、同街重复与材质节奏。P1 修正后复扫，P2 附图说明处理意见。

### 扫描与交接

~~~sh
npm run eng:v3-scan -- --waves 1-2 --emit-plan docs/voxel_v3/WAVE01_02_REMEDIATION_PLAN.md --emit-schedule docs/voxel_v3/wave01_02_remediation_schedule.json
npm run eng:v3-scan -- --waves 3-16 --fast
npm run eng:v3-scan -- --all-v3 --json
~~~

`--waves` 按排期筛选，`--all-v3` 逐包发现实际升级，跳过的旧资产单列。可叠加 `--pack`、`--category`、`--entry` 与 `--severity P0,P1`。快速模式只测 LOD0，最终派工跑完整模式。默认排入有 P0/P1 的资产，同件附 P2，`--include-p2` 或显式选择 P2 可另排纯 P2。每波至多 10 人，每人至多 12 件。按包和写入路径互斥，待原波合入后再派工。扫描成功表示取得证据，验收另看缺陷清单和人工复核。

<a id="v32"></a>
## V3.2 组合能力索引

沿用 01–07 的类别和 Tier A / B 数值。一件素材可以同时用多份扩展规范，按实际使用能力选读。新声明是可选的纯数据。包内仍禁顶层 Three 对象、私有计时器、着色器和自行驱动的更新循环。

| 使用场景 | 先读 | 加读 |
|---|---|---|
| 城门、圣殿、深井、桥港 | [01 建筑](01_SKILL_BUILDINGS_AND_INTERIORS.md) | [08 巨构与地标](08_MONUMENTAL_STRUCTURES_AND_LANDMARKS.md) |
| 机械、软织物、窗、水景 | [07 载具与机械](07_SKILL_VEHICLES_SHIPS_AND_MECHANISMS.md) | [09 机构与混合材质](09_KINETICS_CLOTH_GLASS_AND_WATER.md) |
| 箱柜、坐卧、工位 | [03 家具](03_SKILL_FURNITURE_AND_DECOR.md) | [10 关节家具](10_INTERACTIVE_ARTICULATED_FURNITURE.md) |
| 物种动作、栖息和警戒 | [04 骨架](04_SKILL_CREATURES_RIGGING_AND_ANIMATION.md) | [11 参数动作](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) |

先用 [运行时示范](../../src/core/asset_runtime/NextGenExemplarBuilders.js) 对照数据形状，再按 [桌面整体验收](../ASSET_NEXTGEN_ARCHITECTURE_AND_PERF.md) 报告可见实例和逐档成本。执行 `node --test tests/asset-nextgen-runtime.test.js` 验证共享能力，另测自己的条目。原准入器与返修扫描器继续检查各自覆盖的项目。
