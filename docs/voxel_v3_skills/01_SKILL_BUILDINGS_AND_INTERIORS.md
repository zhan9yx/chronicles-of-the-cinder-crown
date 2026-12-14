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
