# Voxel V3 核心与准入标准

为 1.75 m 人像定标。先写功能与负空间，再雕外轮廓，最后按材质铺色。重做前在 `asset-viewer.html?craft=v3&spin=0` 查同类样板。运行规则在 [VoxelV3Standards.js](../../src/core/VoxelV3Standards.js)，验证在 [check-voxel-v3-admission.mjs](../../scripts/engineering/check-voxel-v3-admission.mjs)。逐条读取 category、baseClass、名称与 ID。文化、宠物和首领包都混有其他类别。

## 硬性准入表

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
