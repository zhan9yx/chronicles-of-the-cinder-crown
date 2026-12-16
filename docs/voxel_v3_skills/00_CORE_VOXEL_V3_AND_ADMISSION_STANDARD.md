# Voxel V3 核心与准入标准

每件开工与交件均按 [20 单轮生产与本地氢模型复审](20_LOCAL_ASSET_REVIEW.md)。先写可见用途清单和实际操作，再写构件。作者自检、自动化、双档实拍、本地 Hydrogen 和独立签收逐项留证，缺项停在本地。

开工前先查 [18 固定构件与素材接入](18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md)。复用结构与材质，独立交付可取物件。收件时核对单包预览、精确引用和实际使用位置。

普通资产以 1.75 m 人像定标，V3.2 生物专用 1.80 m 参照。先写功能与负空间，再雕外轮廓，最后按材质铺色。重做前在 `asset-viewer.html?craft=v3&spin=0` 查同类样板。运行规则在 [VoxelV3Standards.js](../../src/core/VoxelV3Standards.js)，验证在 [check-voxel-v3-admission.mjs](../../scripts/engineering/check-voxel-v3-admission.mjs)。逐条读取 category、baseClass、名称与 ID。文化、宠物和首领包都混有其他类别。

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
## Tier B 生产与返修，V3.2 校准

Tier A 沿用上表、原有全部检查和 `eng:v3-admission`。进行中的波次不改准入条件。新作与返修另交 Tier B 报告。原有 `node scripts/engineering/audit-v3-wave-quality.mjs` 仍可对照首两波。

自由港 31 栋建筑全部取 LOD0 时共 6,316,100 顶点，单遍约 88 个缓冲批次。均衡档在相同位置改用真实代理后为 898,812 顶点、34 批。下表是扫描升级优先级，原各类小预算仍可作为美术制作目标。每格依次为目标、警戒上限、阻断上限。严格大于各值分别记 P2、P1、P0，若仅 LOD0 顶点到 P1，且 LOD1 顶点和两档建筑代理均未过各自 P2 线，则该项只记 P2。极端 P0、独立批次和远档风险不降级。所有项目取最高级，每件只报一条预算记录。P1 必须修，P0 阻止进入量产场景。构建失败、骨架失效、LOD1 为空或顶点不降均为 P0。

| 生产档 | LOD0 顶点 | LOD1 顶点 | LOD0 批次 | LOD1 批次 |
|---|---:|---:|---:|---:|
| major_landmark | 260000/310000/340000 | 120000/150000/180000 | 4/5/6 | 4/5/6 |
| medium_building | 260000/310000/340000 | 120000/150000/180000 | 4/5/6 | 4/5/6 |
| small_building | 190000/235000/275000 | 85000/105000/125000 | 4/5/6 | 4/5/6 |
| small_prop | 60000/74000/80000 | 21000/27000/33000 | 2/3/3 | 2/3/3 |
| furniture | 95000/145000/210000 | 35000/48000/70000 | 3/4/4 | 3/4/4 |
| creature | 135000/210000/300000 | 43000/65000/95000 | 24/30/36 | 24/30/36 |
| flora | 160000/265000/360000 | 50000/82000/115000 | 2/3/4 | 2/3/4 |
| equipment | 69000/84000/90000 | 19000/23000/28000 | 3/4/4 | 3/4/4 |
| vehicle | 145000/170000/180000 | 47000/57000/70000 | 6/8/10 | 6/8/10 |

- 骨架双翼实测各 ≥4 个连续关节时，独立翼尖各预留一批，两档绘制线为 24 / 32 / 36。逐关节计费，硬上限不变，同屏预算另算。
- 均衡档 900,000 顶点、88 批。按运行时封闭降采样重建建筑代理，中档 50,000 / 60,000 / 90,000，远档 6,000 / 8,000 / 10,000。按 15 栋中景或 112 栋远景分享顶点预算做预警，实际同屏还受批次、阴影和缓冲约束。画廊 LOD1 与世界代理分开记录，快速模式不推断代理达标。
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

`--waves` 按排期筛选，`--all-v3` 逐包发现实际升级，跳过的旧资产单列。可叠加 `--pack`、`--category`、`--entry` 与 `--severity P0,P1`。快速模式只测 LOD0，最终派工跑完整模式。默认排入有 P0/P1 的资产，同件附 P2，`--include-p2` 或显式选择 P2 可另排纯 P2。按[总控执行单](../PRODUCTION_WORKFLOW.md)每批最多十个写入席。建筑、家具、生物、穿戴、载具、复杂件与 P0 每席一件，普通植被最多两件，简单小物最多四件。在途大单保留归属，按上限拆成连续小批。按包和写入路径互斥，待原波合入后再派工。扫描成功表示取得证据，验收另看缺陷清单和人工复核。

<a id="v32"></a>
## V3.2 组合能力索引

沿用 01–07 分类和 Tier A。Tier B 以本页校准表为准。一件素材可以同时用多份扩展规范，按实际使用能力选读。新声明是可选的纯数据。包内仍禁顶层 Three 对象、私有计时器、着色器和自行驱动的更新循环。

| 使用场景 | 先读 | 加读 |
|---|---|---|
| 陈列、容器、随动挂点、可拿取货物与历史拆件 | [03 家具](03_SKILL_FURNITURE_AND_DECOR.md) | [16 原子素材与交互](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) |
| 常见敌对、野生和家养生物的基础型与变体 | [14 生态](14_LIVING_MONSTER_ECOLOGY_AND_AI.md) | [17 基类与变体](17_CREATURE_FAMILIES_AND_VARIANTS.md) |
| 庄园、商会、合院、大型工坊、地标分翼 | [01 建筑](01_SKILL_BUILDINGS_AND_INTERIORS.md) | [15 大建筑首交验收](15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 与 [专波派工](../voxel_v3/SESSION2_LARGE_BUILDING_DISPATCH.md) |
| 城门、圣殿、深井、桥港 | [01 建筑](01_SKILL_BUILDINGS_AND_INTERIORS.md) | [08 巨构与地标](08_MONUMENTAL_STRUCTURES_AND_LANDMARKS.md) |
| 机械、软织物、窗、水景 | [07 载具与机械](07_SKILL_VEHICLES_SHIPS_AND_MECHANISMS.md) | [09 机构与混合材质](09_KINETICS_CLOTH_GLASS_AND_WATER.md) |
| 箱柜、坐卧、工位 | [03 家具](03_SKILL_FURNITURE_AND_DECOR.md) | [10 关节家具](10_INTERACTIVE_ARTICULATED_FURNITURE.md) |
| 物种动作、栖息和警戒 | [04 骨架](04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) | [11 参数动作](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) |
| 玩家骨架、盔甲与衣摆 | [06 装备](06_SKILL_WEAPONS_TOOLS_AND_WARDROBE.md) | [12 角色与穿戴](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md) |
| 凝胶、晶体、鳞片与符文 | [09 混合材质](09_KINETICS_CLOTH_GLASS_AND_WATER.md) | [13 特殊材质](13_SPECIAL_SHADERS_SLIME_AND_EMISSIVE.md) |
| 营地日程、地域变体与交涉 | [11 参数动作](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) | [14 怪物生态](14_LIVING_MONSTER_ECOLOGY_AND_AI.md) |

先用 [运行时示范](../../src/core/asset_runtime/NextGenExemplarBuilders.js) 对照数据形状，再按 [桌面整体验收](../ASSET_NEXTGEN_ARCHITECTURE_AND_PERF.md) 报告可见实例和逐档成本。执行 `node --test tests/asset-nextgen-runtime.test.js` 验证共享能力，另测自己的条目。原准入器与返修扫描器继续检查各自覆盖的项目。

### 放入世界前

1. 先按 [全包审计](../voxel_v3/PACK_GRANULARITY_DISPOSITION_AUDIT.md) 查条目。天气、水谱、布局、政体、剧情和表情预览保留在画廊。命中 [分流策略](../../src/core/asset_runtime/WorldAssetPolicy.js) 的条目禁止实例化，P2 路由永不返修。混合包逐 ID 查，保留真桥、码头和合院。
2. 天然矿石和树根不得焊展台。查近圆薄底、树冠三层以上扁盘和织物密集封闭孔。船帆交逆光双面图，转子交整周扫掠，静止建筑与叶片净距 ≥0.30 m。单帧重叠只能触发复核。数值与误判边界见 [13 图校准](../voxel_v3/SEVEN_CAT_CALIBRATION_AUDIT.md)。
3. 成年鲸体长 14–24 m，成年大型飞龙翼展 4.5–9 m。禁止椭圆体拼接造成连续收腰，禁止双折板翼。按 [04 新规](04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) 实做连续放样与四段翼，按 [11](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 交物种动作清单、分段轨迹和三阶段攻击。五态准入继续保留。

## Turn 13 世界用途复审

交件时给出用途和消费者。**展馆样件**验证造型，**生成参考**交种型、结构与生境，**可放置实体**交实建接触面、碰撞和出入口，**可交互设施**再交端口、资源与重载后的状态。按实际用途逐项收件，同一 ID 可以同时有多条证据。旧版合格保留原记录，新增用途待验。先查[批注二审表](../TURN13_WORLD_REVIEW.md)，核实同一生成器的旧件与在途件，归原锁处理。

- 树、湿地与地貌用 [05](05_SKILL_FLORA_AND_LANDFORMS.md)，带水按 [09](09_KINETICS_CLOTH_GLASS_AND_WATER.md) 区分局部水景和地表水系。
- 楼层和斜面用 [01](01_SKILL_BUILDINGS_AND_INTERIORS.md)、[08](08_MONUMENTAL_STRUCTURES_AND_LANDMARKS.md) 与 [15](15_LARGE_BUILDING_DETAIL_AND_REVIEW.md)。烟火、采集、吊机加 [16](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md)。
- Astra 维护生成器、控制器和探针。保留原包 ID，按[合流表](../PRODUCTION_WORKFLOW.md#turn-14-世界展馆和剧情合流)提交实建样件与声明。先用 `npm run eng:review -- --json` 查派发和缺证项，交独立复验后跑 `npm run eng:review -- --evidence <目录> --strict`。收件和实景签收分别记录。

## Turn 15 使用场景复验

按 [第二批清单](../review_annotations/batch_20261216_02_review.json) 与 [诊断](../TURN15_WORLD_REVIEW.md) 认领。作者先看原视角完整过程，再从侧、后、底与逆光检查支撑和遮挡，在图中指出最危险的部位、时间与判据。独立审稿人用同一版本复现，保留失败帧与修正后证据。未能实拍时写待验。GOOD 留作视觉参照。

- 运动走 04、11、17，胶体加 13。餐食走 02、16，披挂走 06、12。单靠命名、动作数或标签覆盖无法签收使用效果。
- 多层重复、分翼常驻、宫城院区与跨区地标走 [19](19_COMPLEX_BUILDINGS_AND_PRECINCTS.md)。局部照常按 01、08、15 交。功能性重复先标明规律与例外，再看完整路线、天际线和全帧预算。
- 批次汇总 `eng:review` 的证据放在根目录下同名批次子目录，单批模式直接给该子目录。按[总控](../PRODUCTION_WORKFLOW.md)区分收件和签收。
