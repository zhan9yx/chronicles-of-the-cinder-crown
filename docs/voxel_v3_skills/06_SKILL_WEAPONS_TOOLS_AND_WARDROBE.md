# 装备与服饰制作与验收

`weapons_tools_and_wardrobe` 以 1.75 m 人像为尺。格距上限 0.010 m。实际 X×Y×Z 至少 16×48×8 格。可见基色 ≥12 种，LOD0 ≤90,000 顶点、≤4 次绘制。展示态最长边 0.15–2.8 m。服装以 1.75 m 角色的肩、腰和手部挂点试穿。

参照 `weapons_tools/mh_monster_forged_gear/frosthorn.js`。仅定义游戏展示网格。以角色全身高度核对装备轮廓和握持插槽，明确正面、背面和染色通道。用分层轮廓表现高光边、凹槽暗带和冷色纹样。metal 仅用于金属表面，纹样用 strand 连到本体。衣料使用 drape，沿褶线压暗，保留腰带与衣摆的层差。

图 5 的同色团块和图 6 的断裂布条都是拒收项。切到背面检查悬空饰品、遮挡和材质串色。

## 生产接法

路径相对 `src/content/packs/`，共享内核相对仓库根。用 [核心规范](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) 的 API。在现有工厂中仅替换命中 ID 的描述符。下面的尺寸属于样板，其他 ID 要重新量取。

```js
return upgrade(entry, frosthorn, .008, [59, 211, 19])
```

## 验证

```sh
node scripts/engineering/check-voxel-v3-admission.mjs --entry c6_mhg_wep_frosthorn_greatsword --strict-v3
npm run eng:packs
```

- `c6_mhg_wep_frosthorn_greatsword` 实测 0.472×1.688×0.152 m，59×211×19 格。

<a id="v31"></a>
## V3.1 角色展示和服装挂点

按 [equipment](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v31) 控制 LOD0 / LOD1 目标 18000 / 6000 顶点。展示最长边在 0.15–2.80 m 内，最长轴与最短轴比超过 45 记 P1 复核。以 1.75 m 角色测试展示比例，不靠相机缩放修正。

仅验虚拟角色挂接。以角色骨架为基准，手部展示插槽和服装肩腰挂点在绑定姿势的局部原点偏差 ≤0.02 m，四元数长度与 1 的误差 ≤0.001。换装前后各留正背面和抬臂截图，复核左右、法线、衣摆和染色遮罩。长形道具的主体、柄部和末端从剪影可辨。轮廓边、暗缝与饰带分三段明度，至少两类材质能从近景分辨。远景先合并内衬装饰，保留衣摆层差和主要色带。挂接姿势与材质须人工签验。

扫描器检查每个角色显示插槽的 ID、父骨骼、有限位置与 16 元局部矩阵。矩阵平移分量与声明位置相差超过 0.02 m 或旋转未归一，记 P1。服装缺 requiredBones、bodyMask、正值 shellOffsetMeters 或分区净空，记 P1。矩阵自洽仍需对照角色姿势，防止一组数据一起偏移。

领扣、肩片与随动衣摆分别交付。穿戴模式实建时检查软区有对应面片和固定边，按 [12](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md) 验转身、逆风和换装。展架静态截图只签陈列用途。
