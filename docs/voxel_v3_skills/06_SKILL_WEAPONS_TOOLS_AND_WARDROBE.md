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
