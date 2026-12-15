# 建筑与室内结构制作与验收

`buildings_and_architecture` 以 1.75 m 人像为尺。格距上限 0.0625，巨型 complex 0.08 m。实际 X×Y×Z 至少 120×90×96 格。可见基色 ≥24 种，LOD0 ≤400,000 顶点、≤6 次绘制。住宅净宽深 ≥7.5×6 m，大厅、商铺、旅店 ≥10×8 m。每层净高 ≥2.6 m，门 ≥1.25×2.25 m。

以 `src/core/VoxelV3Architecture.js` 的 buildHouse 为入口。三种样式分别做下垂双坡与歪柱、转角塔与压蜜工坊、石扶壁与壁炉。新房必须重新布置体量、动线和功能。不要仅改 style 色号。

1. 用墙体内缘量净宽深。以地面格界 grade=4 为 y=0，楼面在第 52 格界，门洞净 27×38 格。楼上开孔对准阶梯，踏步宽 ≥0.9 m，起级 ≤0.21 m，踏深 ≥0.24 m，至少 12 级，逐级留 2 m 净空。两层实铺面积都要达到内缘的 76%。
2. 用 ashlar 做凸砌勒脚，plaster 补墙，timber 做斜撑和挑梁。windowBay 先切透五格墙，再向内放玻璃、窗棂，向外加窗台和百叶。lockRoof 在同一网格填满 plate 至每个檐口采样，不允许靠烟囱掩盖整条空气缝。
3. 保留 interiorMeta 的 floors、rooms、stairwell、furnitureZones、doorClearanceMeters、doorBaseY、storyHeightsMeters 和 plan。入口目标 0 m，超过 0.6 m 或被挡拒收。门廊下沉结构不能抬高屋体。分层检查灶体、楼板底和上层家具。

图 1 的裸基础、图 2 的贴盒塔和图 3 的脱檐都拒收。同包三轴差均 ≤3.5% 且顶点差 <4% 判重。

## 生产接法

路径相对 `src/content/packs/`，共享内核相对仓库根。用 [核心规范](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) 的 API。在现有工厂中仅替换命中 ID 的描述符。下面的尺寸属于样板，其他 ID 要重新量取。

```js
return houseEntry(entry, 'apiary', [231, 175, 150])
```

## 验证

```sh
node scripts/engineering/check-voxel-v3-admission.mjs --entry c1_rural_shanty_thatch_lean_to_hovel --strict-v3
node scripts/engineering/check-voxel-v3-admission.mjs --entry c1_rural_emeraldbough_apiary_curved_lodge --strict-v3
node scripts/engineering/check-voxel-v3-admission.mjs --entry c1_lab_monster_chef_ironpot_safehouse --strict-v3
npm run eng:packs
```

- `c1_rural_shanty_thatch_lean_to_hovel` 实测 10.1875×9.875×8.6875 m，163×158×139 格。
- `c1_rural_emeraldbough_apiary_curved_lodge` 实测 14.4375×10.9375×9.375 m，231×175×150 格。
- `c1_lab_monster_chef_ironpot_safehouse` 实测 12×9.875×10.125 m，192×158×162 格。

## 前两波复核后的制作要求

以下属于送审证据，保持原有格距、顶点数、绘制次数、楼板覆盖率与门洞门槛。旧包仍用原入口。每波执行 `node scripts/engineering/audit-v3-wave-quality.mjs --json` 可复核首两波的对照组。脚本仅扫描排期前两波，后续波仍需对本波逐件做既有 admission 和实机复核。

1. **先看剪影**。提交前、侧、俯三张无色正交图和一张同街区远景。俯视占比超过 90% 且较窄立面仍超过 72% 时，解释平面为何需要完整矩形。八角厅应从门厅、主厅转角、内廊、屋架读出八边。仅加一个八边屋顶亭无法通过题材验收。行会大厅应能从等候廊、张榜面、递交窗口与货栈分辨，不能只靠换招牌。
2. **机构要讲得通**。钟面逐向检查读数。画出轴心、转向和相切节圆。无法传动的外露齿轮只能标为静态纹章。用局部磨蚀、檐下积灰、沿海铜绿和门口踩亮的石材区分用途，避免满墙等距重复细线。
3. **把三种高度分别标清**。注明门槛标高、地下勒脚深度和碰撞范围。沿长轴正反各试 12% 坡及一处岸线，测门外落脚点、下坡角和桥头。脚本的缺口估算超过 0.20 m 要复核。不要加高整栋或把水面当河床。固定城引用尺寸改变后，由集成人员运行 `node scripts/engineering/sync-fixed-hub-bounds.mjs --write` 更新世界侧缓存，复测五城。
4. **壳体优先**。新建筑可令描述符 `shellOnly: true` 并让 `buildVisual(ctx)` 传递上下文。保留楼板、门窗、柱、楼梯、烟道、承重灶与碰撞。删除可移动的桌、床、柜与散物，保留空的 `furnitureZones`。用 `shellSpec.rooms` 以局部米填写 `x,z,hx,hz,floorId,floorY,ceiling,kind,doors,stairs,windows,obstacles`。斜墙补 `polygon`。门扇扫过范围必须包含在门区内，楼梯提供可站立的 `approach`。旧建筑选 `hybrid` 时把固定物纳入障碍，`baked` 不再增摆。新桌需写明 `surfaceTopY` 与无装饰的 `supportRects`，绝不把烛台顶部当作桌面。
5. **剖切与成本分开验**。同一朝向分别看封顶、首层、楼板下方与楼梯拐角。记录切口是否有裸露背面、悬空杆、遮眼残墙或碰撞未消失。用 30 栋街区的可见顶点、材质批次和相机实测帧时验收。脚本中的 box 次数代表建造操作，几何缓冲数只是单遍绘制估计。两者均不能代替帧时。
